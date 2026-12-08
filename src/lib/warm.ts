/**
 * Makes a tool's first use quick, and its slow first use honest.
 *
 * The build writes warm.json: for each tool, the files its engine loads only
 * once a file is picked (pdf.js, qpdf, libheif, the AI models…), with their
 * raw and gzipped sizes (see toolWarmMap in vite.config.ts).
 *
 * - warmTool(): while the person reads the tool page, fetch the small engines
 *   in the background, so the service worker and HTTP cache already hold them.
 * - installDownloadProgress(): count the bytes of the big downloads (AI models)
 *   as they arrive, for <DownloadProgress />.
 */
import { useSyncExternalStore } from 'react'

type Entry = [file: string, raw: number, gz: number]
type WarmMap = Record<string, Entry[]>

const BASE = import.meta.env.BASE_URL
let map: Promise<WarmMap> | null = null
let sizes: Map<string, [raw: number, gz: number]> | null = null
let loadedMap: WarmMap = {}

export function warmMap(): Promise<WarmMap> {
  map ??= fetch(`${BASE}warm.json`)
    .then((r) => (r.ok ? (r.json() as Promise<WarmMap>) : {}))
    .catch(() => ({}))
    .then((m: WarmMap) => {
      loadedMap = m
      sizes = new Map(Object.values(m).flatMap((files) => files.map(([file, raw, gz]) => [file, [raw, gz]] as const)))
      return m
    })
  return map
}

/** Each engine file fetched ahead is at most this big (gzipped), all of them together at most WARM_TOTAL. */
const WARM_FILE = 1_100_000
const WARM_TOTAL = 1_600_000

type Connection = { saveData?: boolean; effectiveType?: string }
const connection = () => (navigator as Navigator & { connection?: Connection }).connection

function frugal() {
  const c = connection()
  return !!c && (c.saveData === true || c.effectiveType === 'slow-2g' || c.effectiveType === '2g')
}

const idle = () =>
  new Promise<void>((done) => {
    if ('requestIdleCallback' in window) requestIdleCallback(() => done(), { timeout: 3000 })
    else setTimeout(done, 1500)
  })

const warmed = new Set<string>()
/** The tool on screen: its big files are counted as one download. */
let current = ''
export const showingTool = (slug: string) => void (current = slug)

/** Fetch the light part of this tool's engine in the background. Not in dev, the apps or on a data saver. */
export async function warmTool(slug: string) {
  if (!import.meta.env.PROD || warmed.has(slug) || frugal()) return
  warmed.add(slug)
  await idle()
  const files = (await warmMap())[slug]
  if (!files) return
  let total = 0
  const pick = files
    .filter(([, , gz]) => gz <= WARM_FILE)
    .sort((a, b) => a[2] - b[2])
    .filter(([, , gz]) => (total += gz) <= WARM_TOTAL)
  for (const [file] of pick) {
    // One at a time, low priority: never in the way of what the person is doing.
    // Reading the body is what lets the service worker keep it.
    try {
      const r = await fetch(`${BASE}${file}`, { priority: 'low' } as RequestInit)
      await r.arrayBuffer()
    } catch {
      return
    }
  }
}

/* ---------- Progress of big downloads ---------- */

/** Files at least this big (as they arrive, unzipped) get a progress bar. */
const BIG = 1_500_000
/** A file the tool should fetch next but hasn't for this long is not coming (cached, or not needed). */
const GIVE_UP = 8000

/** In bytes over the network (gzipped), which is what the person waits for. */
export type Progress = { loaded: number; total: number } | null
let progress: Progress = null
type Download = { loaded: number; raw: number; gz: number; done: boolean }
/** This round of big downloads, by file: the one under way and the ones the tool loads with it. */
const round = new Map<string, Download>()
const listeners = new Set<() => void>()
let giveUp = 0

let queued = false
/** At most once a frame: a model arrives in hundreds of pieces. */
function publish() {
  if (queued) return
  queued = true
  requestAnimationFrame(() => {
    queued = false
    let loaded = 0
    let total = 0
    for (const d of round.values()) {
      loaded += (d.loaded / d.raw) * d.gz
      total += d.gz
    }
    progress = round.size ? { loaded, total } : null
    for (const l of listeners) l()
  })
}

/** Done when every file is; a file that never starts is dropped after a while. */
function settle() {
  clearTimeout(giveUp)
  const all = [...round.values()]
  if (all.every((d) => d.done)) round.clear()
  else if (!all.some((d) => !d.done && d.loaded > 0)) giveUp = window.setTimeout(() => (round.clear(), publish()), GIVE_UP)
  publish()
}

function begin(file: string, raw: number, gz: number): Download {
  if (!round.size) {
    // The model and its runtime come one after the other: one bar for both, so it never runs back.
    const together = loadedMap[current]
    if (together?.some(([f]) => f === file))
      for (const [f, r, g] of together) if (r >= BIG) round.set(f, { loaded: 0, raw: r, gz: g, done: false })
  }
  const d = { loaded: 0, raw, gz, done: false }
  round.set(file, d)
  clearTimeout(giveUp)
  publish()
  return d
}

export function useDownloadProgress(): Progress {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => progress,
    () => null,
  )
}

function assetFile(input: RequestInfo | URL): string | null {
  try {
    const url = new URL(input instanceof Request ? input.url : String(input), location.href)
    const prefix = `${BASE}assets/`
    if (url.origin !== location.origin || !url.pathname.startsWith(prefix)) return null
    return url.pathname.slice(BASE.length)
  } catch {
    return null
  }
}

/**
 * Wrap fetch so the big engine files report how much has arrived. The size comes
 * from warm.json: the server gzips, so Content-Length is not what arrives.
 * (Workers fetch on their own and are not counted.)
 */
export function installDownloadProgress() {
  if (!import.meta.env.PROD || !window.ReadableStream) return
  void warmMap()
  const original = window.fetch.bind(window)
  window.fetch = async (input, init) => {
    const file = sizes ? assetFile(input) : null
    const size = file ? sizes?.get(file) : undefined
    const response = await original(input, init)
    if (!file || !size || size[0] < BIG || !response.ok || !response.body) return response
    const d = begin(file, size[0], size[1])
    const finish = () => {
      if (d.done) return
      d.done = true
      d.loaded = d.raw
      settle()
    }
    const reader = response.body.getReader()
    const body = new ReadableStream<Uint8Array>({
      async pull(controller) {
        try {
          const { done, value } = await reader.read()
          if (done) {
            finish()
            controller.close()
            return
          }
          d.loaded = Math.min(d.raw, d.loaded + value.byteLength)
          publish()
          controller.enqueue(value)
        } catch (e) {
          finish()
          controller.error(e)
        }
      },
      cancel(reason) {
        finish()
        return reader.cancel(reason)
      },
    })
    const wrapped = new Response(body, { status: response.status, statusText: response.statusText, headers: response.headers })
    // WebAssembly.instantiateStreaming checks the URL and type of what it is given.
    Object.defineProperty(wrapped, 'url', { value: response.url })
    return wrapped
  }
}

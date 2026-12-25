// Offline-first records that can sync between a person's devices.
//
// Tools keep their data here as small JSON records grouped in collections
// ("papan-tugas:card", …). Every write lands in IndexedDB first, so a tool
// works offline exactly like one built on `localStore`. When this device has
// joined a sync space (see crypto.ts), changed records are encrypted and
// pushed to the relay (workers/sync), and records from other devices are
// pulled and merged: per record, the newest write wins, by a hybrid clock
// (wall time, never going backwards, bumped past anything seen) with the
// device id as tie-break. Deletes are kept as tombstones so they sync too.
//
// One space per device covers every synced tool: pair once, everything follows.
// Values must be JSON (turn Blobs into data URLs first).

import { deriveKeys, newSecret, opaqueId, open, seal, type SyncKeys } from './crypto'
import { SYNC_URL } from './config'

export interface SyncRecord {
  col: string
  id: string
  ts: number
  dev: string
  del: boolean
  v: unknown
  dirty: 0 | 1
}

export type SyncStatus = 'off' | 'idle' | 'syncing' | 'offline' | 'error'

export interface SyncState {
  /** False when no relay is configured for this build, or the page cannot encrypt (http). */
  available: boolean
  enabled: boolean
  status: SyncStatus
  error: 'auth' | 'full' | 'network' | 'server' | null
  lastSync: number | null
  pending: number
  secret: string | null
}

// ---------------------------------------------------------------- storage

const DB = 'toowl-sync'
const RECORDS = 'records'
const META = 'meta'
let dbPromise: Promise<IDBDatabase> | null = null

function db() {
  dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => {
      const s = req.result.createObjectStore(RECORDS, { keyPath: ['col', 'id'] })
      s.createIndex('col', 'col')
      s.createIndex('dirty', 'dirty')
      req.result.createObjectStore(META, { keyPath: 'k' })
    }
    req.onsuccess = () => {
      req.result.onversionchange = () => {
        req.result.close()
        dbPromise = null
      }
      resolve(req.result)
    }
    req.onerror = () => reject(req.error)
  })
  return dbPromise
}

function done(tx: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}

const req = <T>(r: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  })

async function getMeta<T>(k: string): Promise<T | undefined> {
  const tx = (await db()).transaction(META)
  return ((await req(tx.objectStore(META).get(k))) as { v: T } | undefined)?.v
}

async function setMeta(k: string, v: unknown) {
  const tx = (await db()).transaction(META, 'readwrite')
  tx.objectStore(META).put({ k, v })
  await done(tx)
}

async function delMeta(k: string) {
  const tx = (await db()).transaction(META, 'readwrite')
  tx.objectStore(META).delete(k)
  await done(tx)
}

// ---------------------------------------------------------------- clock

let device = ''
let clock = 0

async function boot() {
  if (device) return
  device = (await getMeta<string>('device')) ?? ''
  if (!device) {
    device = Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(36).padStart(2, '0'))
      .join('')
      .slice(0, 10)
    await setMeta('device', device)
  }
  clock = (await getMeta<number>('clock')) ?? 0
}

function tick() {
  clock = Math.max(Date.now(), clock + 1)
  void setMeta('clock', clock)
  return clock
}

const newer = (a: { ts: number; dev: string }, b: { ts: number; dev: string }) => a.ts > b.ts || (a.ts === b.ts && a.dev > b.dev)

// ---------------------------------------------------------------- change events

const colListeners = new Map<string, Set<() => void>>()
const stateListeners = new Set<() => void>()

function emit(cols: Iterable<string>) {
  for (const c of cols) colListeners.get(c)?.forEach((f) => f())
}

export function onCollection(col: string, fn: () => void) {
  let set = colListeners.get(col)
  if (!set) colListeners.set(col, (set = new Set()))
  set.add(fn)
  void start()
  return () => void set.delete(fn)
}

// Other tabs of this site write to the same IndexedDB: tell them.
const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('toowl-sync') : null
channel?.addEventListener('message', (e: MessageEvent<{ cols?: string[]; state?: boolean }>) => {
  if (e.data.cols) emit(e.data.cols)
  if (e.data.state) void reloadSpace()
})
const announce = (cols: string[]) => {
  emit(cols)
  channel?.postMessage({ cols })
}

// ---------------------------------------------------------------- records API

export async function listRecords<T>(col: string): Promise<{ id: string; ts: number; v: T }[]> {
  await boot()
  const tx = (await db()).transaction(RECORDS)
  const all = (await req(tx.objectStore(RECORDS).index('col').getAll(col))) as SyncRecord[]
  return all.filter((r) => !r.del).map((r) => ({ id: r.id, ts: r.ts, v: r.v as T }))
}

/** Writes several records in one go (one transaction, one event). */
export async function writeRecords(col: string, changes: { id: string; v?: unknown; del?: boolean }[]) {
  if (!changes.length) return
  await boot()
  const tx = (await db()).transaction(RECORDS, 'readwrite')
  const s = tx.objectStore(RECORDS)
  for (const c of changes) s.put({ col, id: c.id, ts: tick(), dev: device, del: !!c.del, v: c.del ? null : (c.v ?? null), dirty: 1 } satisfies SyncRecord)
  await done(tx)
  void navigator.storage?.persist?.()
  announce([col])
  schedulePush()
}

// ---------------------------------------------------------------- sync state

let keys: SyncKeys | null = null
let seq = 0
// Without https (a packaged tool on an http page) there is no crypto.subtle, so nothing could be encrypted.
let state: SyncState = { available: !!syncUrl() && !!globalThis.crypto?.subtle, enabled: false, status: 'off', error: null, lastSync: null, pending: 0, secret: null }

export function syncUrl(): string {
  try {
    const o = localStorage.getItem('toowl:sync-url')
    if (o) return o.replace(/\/+$/, '')
  } catch {
    // storage blocked
  }
  return SYNC_URL
}

function setState(p: Partial<SyncState>) {
  state = { ...state, ...p }
  stateListeners.forEach((f) => f())
}

export const getSyncState = () => state

export function onSyncState(fn: () => void) {
  stateListeners.add(fn)
  void start()
  return () => void stateListeners.delete(fn)
}

interface SpaceMeta {
  secret: string
  seq: number
  lastSync: number | null
}

async function countDirty() {
  const tx = (await db()).transaction(RECORDS)
  return req(tx.objectStore(RECORDS).index('dirty').count(1))
}

let started: Promise<void> | null = null
function start() {
  started ??= (async () => {
    await boot()
    await reloadSpace()
    if (typeof window === 'undefined') return
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        void syncNow()
        connect()
      }
    })
    window.addEventListener('online', () => {
      void syncNow()
      connect()
    })
    window.setInterval(() => {
      if (document.visibilityState === 'visible') void syncNow()
    }, 60_000)
  })()
  return started
}

async function reloadSpace() {
  const sp = await getMeta<SpaceMeta>('space')
  const pending = await countDirty()
  if (!sp) {
    keys = null
    disconnect()
    setState({ enabled: false, status: 'off', secret: null, lastSync: null, pending, error: null })
    return
  }
  if (keys?.secret !== sp.secret) {
    keys = await deriveKeys(sp.secret)
    disconnect()
  }
  seq = sp.seq
  setState({ enabled: true, secret: sp.secret, lastSync: sp.lastSync, pending, status: state.status === 'off' ? 'idle' : state.status })
  void syncNow()
  connect()
}

// ---------------------------------------------------------------- relay

class RelayError extends Error {
  kind: 'auth' | 'full' | 'network' | 'server'
  constructor(kind: RelayError['kind']) {
    super(kind)
    this.kind = kind
  }
}

async function relay<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${syncUrl()}/v1/${keys!.space}${path}`, {
      ...init,
      headers: { authorization: `Bearer ${keys!.token}`, ...(init?.body ? { 'content-type': 'application/json' } : {}) },
    })
  } catch {
    throw new RelayError('network')
  }
  if (res.status === 401) throw new RelayError('auth')
  if (res.status === 507) throw new RelayError('full')
  if (!res.ok) throw new RelayError('server')
  return res.json() as Promise<T>
}

interface Sealed {
  col: string
  id: string
  ts: number
  dev: string
  del: boolean
  v: unknown
}

const idCache = new Map<string, string>()
async function relayId(col: string, id: string) {
  const name = `${col}\u0000${id}`
  let k = idCache.get(name)
  if (!k) idCache.set(name, (k = await opaqueId(keys!, name)))
  return k
}

async function pull() {
  const changed = new Set<string>()
  for (;;) {
    const res = await relay<{ items: { k: string; ts: number; d: string; c: string }[]; seq: number; more: boolean }>(`/pull?since=${seq}`)
    if (res.seq < seq) {
      // The relay copy was wiped (or expired): start over and upload everything again.
      seq = 0
      await markAllDirty()
      continue
    }
    const incoming: Sealed[] = []
    for (const it of res.items) {
      try {
        const r = await open<Sealed>(keys!, it.k, it.c)
        // The plaintext clock must match what the relay ordered by.
        if (r.ts === it.ts && r.dev === it.d && typeof r.col === 'string' && typeof r.id === 'string') incoming.push(r)
      } catch {
        // not ours / damaged: skip
      }
    }
    if (incoming.length) {
      const tx = (await db()).transaction(RECORDS, 'readwrite')
      const s = tx.objectStore(RECORDS)
      for (const r of incoming) {
        clock = Math.max(clock, r.ts)
        const cur = (await req(s.get([r.col, r.id]))) as SyncRecord | undefined
        if (!cur || newer(r, cur)) {
          s.put({ col: r.col, id: r.id, ts: r.ts, dev: r.dev, del: !!r.del, v: r.del ? null : r.v, dirty: 0 } satisfies SyncRecord)
          changed.add(r.col)
        }
      }
      await done(tx)
      void setMeta('clock', clock)
    }
    seq = res.seq
    await saveSpace({ seq })
    if (!res.more) break
  }
  if (changed.size) announce([...changed])
}

async function push() {
  for (;;) {
    const tx = (await db()).transaction(RECORDS)
    const dirty = (await req(tx.objectStore(RECORDS).index('dirty').getAll(1, 200))) as SyncRecord[]
    if (!dirty.length) return
    const items = await Promise.all(
      dirty.map(async (r) => {
        const k = await relayId(r.col, r.id)
        return { k, ts: r.ts, d: r.dev, c: await seal(keys!, k, { col: r.col, id: r.id, ts: r.ts, dev: r.dev, del: r.del, v: r.v } satisfies Sealed) }
      }),
    )
    await relay('/push', { method: 'POST', body: JSON.stringify({ items }) })
    const wtx = (await db()).transaction(RECORDS, 'readwrite')
    const s = wtx.objectStore(RECORDS)
    for (const r of dirty) {
      const cur = (await req(s.get([r.col, r.id]))) as SyncRecord | undefined
      // Changed again while we were pushing? Leave it dirty for the next round.
      if (cur && cur.ts === r.ts && cur.dev === r.dev) s.put({ ...cur, dirty: 0 })
    }
    await done(wtx)
  }
}

async function saveSpace(p: Partial<SpaceMeta>) {
  const sp = await getMeta<SpaceMeta>('space')
  if (sp && keys && sp.secret === keys.secret) await setMeta('space', { ...sp, ...p })
}

let running: Promise<void> | null = null
let again = false

/** Pull then push. Safe to call any time; calls during a run are folded into one more run. */
export function syncNow(): Promise<void> {
  if (!keys || !syncUrl()) return Promise.resolve()
  if (running) {
    again = true
    return running
  }
  running = (async () => {
    do {
      again = false
      const k = keys
      if (!k) break
      setState({ status: 'syncing' })
      try {
        await pull()
        await push()
        const now = Date.now()
        await saveSpace({ lastSync: now })
        setState({ status: 'idle', error: null, lastSync: now, pending: await countDirty() })
      } catch (e) {
        const kind = e instanceof RelayError ? e.kind : 'server'
        setState({ status: kind === 'network' ? 'offline' : 'error', error: kind, pending: await countDirty() })
        break
      }
    } while (again && keys)
  })().finally(() => {
    running = null
  })
  return running
}

let pushTimer = 0
function schedulePush() {
  void countDirty().then((pending) => setState({ pending }))
  if (!keys) return
  window.clearTimeout(pushTimer)
  pushTimer = window.setTimeout(() => void syncNow(), 1200)
}

// Live updates: the relay pings every open device after a push.
let ws: WebSocket | null = null
let wsRetry = 0
let wsTimer = 0

function connect() {
  if (!keys || ws || typeof WebSocket !== 'function' || document.visibilityState !== 'visible' || !syncUrl()) return
  const url = `${syncUrl().replace(/^http/, 'ws')}/v1/${keys.space}/ws?token=${keys.token}`
  const sock = new WebSocket(url)
  ws = sock
  sock.onopen = () => {
    wsRetry = 0
  }
  sock.onmessage = (e) => {
    try {
      const m = JSON.parse(String(e.data)) as { seq?: number }
      if (typeof m.seq === 'number' && m.seq > seq) void syncNow()
    } catch {
      // ping/pong
    }
  }
  sock.onclose = () => {
    if (ws !== sock) return
    ws = null
    if (!keys) return
    window.clearTimeout(wsTimer)
    wsTimer = window.setTimeout(connect, Math.min(60_000, 2000 * 2 ** wsRetry++))
  }
}

function disconnect() {
  window.clearTimeout(wsTimer)
  const s = ws
  ws = null
  s?.close()
}

// ---------------------------------------------------------------- pairing

async function markAllDirty() {
  const tx = (await db()).transaction(RECORDS, 'readwrite')
  const s = tx.objectStore(RECORDS)
  const all = (await req(s.getAll())) as SyncRecord[]
  for (const r of all) if (!r.dirty) s.put({ ...r, dirty: 1 })
  await done(tx)
}

/** Starts a new space with this device's data. */
export const enableSync = () => joinSync(newSecret())

/** Joins a space from a pairing link; this device's records are merged in. */
export async function joinSync(secret: string) {
  await start()
  await markAllDirty()
  idCache.clear()
  await setMeta('space', { secret, seq: 0, lastSync: null } satisfies SpaceMeta)
  channel?.postMessage({ state: true })
  await reloadSpace()
}

/** Stops syncing on this device (its data stays). `wipe` also deletes the relay copy for every device. */
export async function leaveSync(wipe = false) {
  if (wipe && keys) await relay('', { method: 'DELETE' }).catch(() => undefined)
  await delMeta('space')
  idCache.clear()
  channel?.postMessage({ state: true })
  await reloadSpace()
}

export const pairingLink = (secret: string, base = location.origin + location.pathname + location.search) => `${base}#sync=${secret}`

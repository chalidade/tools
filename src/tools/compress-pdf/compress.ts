// Compresses a PDF in the visitor's browser, keeping its text as text.
//
// 1. qpdf dumps the PDF as JSON with every stream's raw bytes inline.
// 2. Each JPEG image (DCTDecode) is decoded by the browser, scaled down and
//    re-encoded at a lower quality — kept only when it actually got smaller.
// 3. qpdf rebuilds the PDF from that JSON, recompressing every other stream
//    and packing objects into compressed object streams.
//
// Other image kinds (PNG-style Flate images, CMYK JPEGs) are left as they are.

import { tr } from '@/lib/i18n'
import { runQpdf } from '@/lib/qpdf'

export type Level = 'light' | 'medium' | 'strong'

/** How far photos are shrunk: longest side in pixels and JPEG quality (0–1). */
export interface Settings {
  maxSide: number
  quality: number
}

const LEVELS: Record<Level, Settings> = {
  light: { maxSide: 2400, quality: 0.82 },
  medium: { maxSide: 1600, quality: 0.7 },
  strong: { maxSide: 1100, quality: 0.55 },
}

export interface CompressResult {
  output: Uint8Array
  before: number
  after: number
  images: { found: number; shrunk: number }
}

export interface TargetResult extends CompressResult {
  /** The output is at or under the target. */
  reached: boolean
  /** Pages had to be turned into images (text no longer selectable). */
  rasterized: boolean
}

type PdfValue = string | number | boolean | null | PdfValue[] | { [key: string]: PdfValue }
type PdfDict = Record<string, PdfValue>
type JsonObject = { value?: PdfValue; stream?: { dict: PdfDict; data?: string } }

const OPTIMIZE = ['--object-streams=generate', '--compress-streams=y', '--recompress-flate', '--compression-level=9']

function fromBase64(b64: string) {
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return bytes
}

async function toBase64(blob: Blob) {
  const url: string = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
  return url.slice(url.indexOf(',') + 1)
}

/** Colour components of an image's colour space; null when it is one we should not touch. */
function components(space: PdfValue | undefined, objects: Record<string, JsonObject>): number | null {
  if (space === '/DeviceRGB') return 3
  if (space === '/DeviceGray') return 1
  if (Array.isArray(space) && space[0] === '/ICCBased' && typeof space[1] === 'string') {
    const n = objects[`obj:${space[1]}`]?.stream?.dict['/N']
    return n === 1 || n === 3 ? n : null
  }
  return null // CMYK, Lab, Indexed, separations… browsers decode these unreliably
}

const isDct = (filter: PdfValue | undefined) =>
  filter === '/DCTDecode' || (Array.isArray(filter) && filter.length === 1 && filter[0] === '/DCTDecode')

async function shrinkJpeg(data: Uint8Array, maxSide: number, quality: number) {
  const bitmap = await createImageBitmap(new Blob([data as BlobPart], { type: 'image/jpeg' }))
  try {
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob: Blob = await new Promise((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode'))), 'image/jpeg', quality),
    )
    return { blob, width: canvas.width, height: canvas.height }
  } finally {
    bitmap.close()
  }
}

interface Candidate {
  stream: { dict: PdfDict; data?: string }
  dict: PdfDict
  data: string
  original: Uint8Array
}

interface Prepared {
  json: { qpdf: [unknown, Record<string, JsonObject>] }
  objects: Record<string, JsonObject>
  candidates: Candidate[]
}

/** Dumps the PDF once; every attempt starts again from the original image bytes kept here. */
async function prepare(input: Uint8Array, onProgress: (stage: string) => void): Promise<Prepared> {
  onProgress(tr('Membaca struktur PDF…', 'Reading the PDF structure…'))
  const dump = await runQpdf(input, (i, o) => [i, '--json-output=2', '--json-stream-data=inline', '--decode-level=none', o])
  if (dump.code === 2 || !dump.output) throw new Error('read')
  const json = JSON.parse(new TextDecoder().decode(dump.output)) as Prepared['json']
  const objects = json.qpdf[1]

  const candidates = Object.values(objects)
    .filter((o) => {
      const d = o.stream?.dict
      return (
        d && o.stream?.data && d['/Subtype'] === '/Image' && isDct(d['/Filter']) && d['/BitsPerComponent'] === 8 &&
        !d['/Decode'] && !d['/ImageMask'] && components(d['/ColorSpace'], objects) !== null
      )
    })
    .map((o) => ({ stream: o.stream!, dict: { ...o.stream!.dict }, data: o.stream!.data!, original: fromBase64(o.stream!.data!) }))
  return { json, objects, candidates }
}

async function build(
  input: Uint8Array,
  prep: Prepared,
  settings: Settings | null,
  onProgress: (stage: string) => void,
): Promise<CompressResult> {
  const { candidates, objects } = prep
  let shrunk = 0
  for (const [i, c] of (settings ? candidates : []).entries()) {
    const { maxSide, quality } = settings!
    onProgress(tr(`Mengecilkan gambar ${i + 1}/${candidates.length}…`, `Shrinking image ${i + 1}/${candidates.length}…`))
    const stream = c.stream
    stream.dict = { ...c.dict }
    stream.data = c.data
    try {
      const { blob, width, height } = await shrinkJpeg(c.original, maxSide, quality)
      if (blob.size >= c.original.length * 0.9) continue // not worth it: keep the original
      stream.data = await toBase64(blob)
      stream.dict['/Width'] = width
      stream.dict['/Height'] = height
      // The canvas always writes an 8-bit RGB (YCbCr) JPEG.
      if (components(stream.dict['/ColorSpace'], objects) === 1) stream.dict['/ColorSpace'] = '/DeviceRGB'
      delete stream.dict['/ColorTransform']
      delete stream.dict['/DecodeParms']
      delete stream.dict['/Length']
      shrunk++
    } catch {
      // The browser could not decode this JPEG: leave it untouched.
    }
  }

  onProgress(tr('Menyusun ulang PDF…', 'Rebuilding the PDF…'))
  const rebuilt = shrunk
    ? await runQpdf(new TextEncoder().encode(JSON.stringify(prep.json)), (i, o) => ['--json-input', i, ...OPTIMIZE, o])
    : await runQpdf(input, (i, o) => [i, ...OPTIMIZE, o])
  if (rebuilt.code === 2 || !rebuilt.output) throw new Error('write')

  // Never hand back something bigger than what came in.
  const output = rebuilt.output.length < input.length ? rebuilt.output : input
  return { output, before: input.length, after: output.length, images: { found: candidates.length, shrunk } }
}

export async function compressPdf(
  input: Uint8Array,
  level: Level | Settings,
  onProgress: (stage: string) => void,
): Promise<CompressResult> {
  const settings = typeof level === 'string' ? LEVELS[level] : level
  return build(input, await prepare(input, onProgress), settings, onProgress)
}

/** From gentle to harsh; the first one that fits is the sharpest result under the target. */
const LADDER: Settings[] = [
  { maxSide: 2400, quality: 0.82 },
  { maxSide: 2000, quality: 0.75 },
  { maxSide: 1600, quality: 0.7 },
  { maxSide: 1300, quality: 0.62 },
  { maxSide: 1100, quality: 0.55 },
  { maxSide: 900, quality: 0.48 },
  { maxSide: 750, quality: 0.42 },
  { maxSide: 600, quality: 0.36 },
]

/**
 * Shrinks a PDF to at most `target` bytes with the least loss that gets there.
 * Photos are shrunk first (text stays text, binary search over LADDER); when
 * that is not enough and `allowRaster` is set, the pages are rendered as JPEG
 * images (rasterize.ts), the way scanned PDFs are stored.
 */
export async function compressToSize(
  input: Uint8Array,
  target: number,
  onProgress: (stage: string) => void,
  { allowRaster = true }: { allowRaster?: boolean } = {},
): Promise<TargetResult> {
  const done = (r: CompressResult, rasterized = false): TargetResult => ({ ...r, reached: r.after <= target, rasterized })
  if (input.length <= target) {
    return done({ output: input, before: input.length, after: input.length, images: { found: 0, shrunk: 0 } })
  }

  const prep = await prepare(input, onProgress)
  let best = await build(input, prep, null, onProgress) // structure only, photos untouched
  if (best.after <= target) return done(best)

  if (prep.candidates.length) {
    let lo = 0
    let hi = LADDER.length - 1
    let fit: CompressResult | null = null
    while (lo <= hi) {
      const mid = (lo + hi) >> 1
      const r = await build(input, prep, LADDER[mid], (s) =>
        onProgress(tr(`Percobaan ${mid + 1}/${LADDER.length}: ${s}`, `Attempt ${mid + 1}/${LADDER.length}: ${s}`)),
      )
      if (r.after < best.after) best = r
      if (r.after <= target) {
        fit = r
        hi = mid - 1
      } else lo = mid + 1
    }
    if (fit) return done(fit)
  }

  if (!allowRaster) return done(best)
  const { rasterizeToSize } = await import('./rasterize')
  const raster = await rasterizeToSize(input, target, onProgress)
  if (raster && raster.length < best.after) {
    return done({ output: raster, before: input.length, after: raster.length, images: best.images }, true)
  }
  return done(best)
}

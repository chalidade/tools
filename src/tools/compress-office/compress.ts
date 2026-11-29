// Shrinks the pictures inside .docx / .pptx / .xlsx (the media/ folder of the
// ZIP) and leaves every other part of the document byte-for-byte alone.

export type OfficeKind = 'docx' | 'pptx' | 'xlsx'

export const officeKind = (name: string): OfficeKind | null => {
  const m = /\.(docx|pptx|xlsx)$/i.exec(name)
  return m ? (m[1].toLowerCase() as OfficeKind) : null
}

/** Picture parts that can be recompressed (media/ of the three formats). */
export const isMediaPath = (path: string) => /^(word|ppt|xl)\/media\/[^/]+\.(jpe?g|png)$/i.test(path)

/** Size after limiting the longest side to `max` px (never enlarges). */
export function fitWithin(width: number, height: number, max: number) {
  const longest = Math.max(width, height)
  if (longest <= max) return { width, height, scaled: false }
  const k = max / longest
  return { width: Math.max(1, Math.round(width * k)), height: Math.max(1, Math.round(height * k)), scaled: true }
}

export interface CompressOptions {
  /** JPEG quality 0.3–0.95. */
  quality: number
  /** Longest side in px. */
  maxSide: number
}

export interface CompressResult {
  blob: Blob
  before: number
  after: number
  images: number
  shrunk: number
}

export async function compressOffice(
  file: File,
  opts: CompressOptions,
  onProgress?: (done: number, total: number) => void,
): Promise<CompressResult> {
  const { default: JSZip } = await import('jszip')
  const zip = await JSZip.loadAsync(await file.arrayBuffer())
  const paths = Object.keys(zip.files).filter((p) => !zip.files[p].dir && isMediaPath(p))
  let shrunk = 0
  let done = 0
  for (const path of paths) {
    const original = await zip.file(path)!.async('uint8array')
    try {
      const isPng = /\.png$/i.test(path)
      const bitmap = await createImageBitmap(new Blob([original as BlobPart], { type: isPng ? 'image/png' : 'image/jpeg' }), {
        imageOrientation: 'from-image',
      })
      const size = fitWithin(bitmap.width, bitmap.height, opts.maxSide)
      // An untouched PNG that needs no resize is already as small as lossless gets here.
      if (isPng && !size.scaled) {
        bitmap.close()
      } else {
        const canvas = document.createElement('canvas')
        canvas.width = size.width
        canvas.height = size.height
        const ctx = canvas.getContext('2d')!
        if (!isPng) {
          ctx.fillStyle = '#fff'
          ctx.fillRect(0, 0, size.width, size.height)
        }
        ctx.drawImage(bitmap, 0, 0, size.width, size.height)
        bitmap.close()
        const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, isPng ? 'image/png' : 'image/jpeg', opts.quality))
        if (out && out.size < original.byteLength) {
          zip.file(path, await out.arrayBuffer())
          shrunk++
        }
      }
    } catch {
      // A picture the browser cannot decode stays as it was.
    }
    onProgress?.(++done, paths.length)
  }
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 }, mimeType: file.type || undefined })
  return { blob, before: file.size, after: blob.size, images: paths.length, shrunk }
}

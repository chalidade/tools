// Shrinks Word, PowerPoint and Excel files (and their OpenDocument cousins) by
// re-encoding the pictures inside: an Office file is a ZIP with its pictures
// in word/media, ppt/media, xl/media (Pictures/ for ODF). Every picture keeps
// its name and format, so no relationship or content-type has to change, and
// its size on the page comes from the document XML, so layout stays the same.
// JPEGs are scaled down and re-encoded; PNGs are scaled down and reduced to a
// palette with UPNG.js, keeping transparency. The rest is re-zipped at the
// highest DEFLATE level. A picture is only replaced when it got smaller.

import { tr } from '@/lib/i18n'

export type Level = 'light' | 'medium' | 'strong'

export const LEVELS: Record<Level, { maxSide: number; quality: number; colors: number }> = {
  light: { maxSide: 2400, quality: 0.85, colors: 0 },
  medium: { maxSide: 1600, quality: 0.75, colors: 256 },
  strong: { maxSide: 1100, quality: 0.6, colors: 128 },
}

export const OFFICE_ACCEPT =
  '.docx,.pptx,.xlsx,.odt,.odp,.ods,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

export class NotOfficeError extends Error {}

export interface OfficeResult {
  blob: Blob
  before: number
  after: number
  pictures: { found: number; shrunk: number }
}

const MEDIA = /^(word|ppt|xl)\/media\/[^/]+\.(jpe?g|png)$|^Pictures\/[^/]+\.(jpe?g|png)$/i

async function shrink(data: Uint8Array, png: boolean, opts: (typeof LEVELS)[Level]): Promise<Uint8Array | null> {
  const bitmap = await createImageBitmap(new Blob([data as BlobPart], { type: png ? 'image/png' : 'image/jpeg' }))
  try {
    const scale = Math.min(1, opts.maxSide / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    const ctx = canvas.getContext('2d')!
    if (!png) {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    let out: Uint8Array
    if (png) {
      const { default: UPNG } = await import('upng-js')
      const px = ctx.getImageData(0, 0, canvas.width, canvas.height).data
      out = new Uint8Array(UPNG.encode([px.buffer as ArrayBuffer], canvas.width, canvas.height, opts.colors))
    } else {
      const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), 'image/jpeg', opts.quality))
      out = new Uint8Array(await blob.arrayBuffer())
    }
    canvas.width = canvas.height = 0
    return out.length < data.length * 0.95 ? out : null
  } finally {
    bitmap.close()
  }
}

export async function compressOffice(file: File, level: Level, onProgress: (stage: string) => void): Promise<OfficeResult> {
  const { default: JSZip } = await import('jszip')
  let zip: InstanceType<typeof JSZip>
  try {
    zip = await JSZip.loadAsync(await file.arrayBuffer())
  } catch {
    throw new NotOfficeError()
  }
  if (!zip.file('[Content_Types].xml') && !zip.file('mimetype')) throw new NotOfficeError()
  const opts = LEVELS[level]
  const media = Object.keys(zip.files).filter((n) => MEDIA.test(n))
  let shrunk = 0
  for (const [i, name] of media.entries()) {
    onProgress(tr(`Mengecilkan gambar ${i + 1}/${media.length}…`, `Shrinking picture ${i + 1}/${media.length}…`))
    const data = await zip.file(name)!.async('uint8array')
    try {
      const out = await shrink(data, /\.png$/i.test(name), opts)
      if (out) {
        zip.file(name, out)
        shrunk++
      }
    } catch {
      // A picture the browser cannot decode (CMYK JPEG, odd PNG): keep it.
    }
  }
  onProgress(tr('Menyusun ulang file…', 'Rebuilding the file…'))
  // ODF wants "mimetype" first and uncompressed; JSZip keeps the original order.
  const mimetype = zip.file('mimetype')
  if (mimetype) zip.file('mimetype', await mimetype.async('string'), { compression: 'STORE' })
  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: file.type || 'application/octet-stream',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  })
  const keep = blob.size >= file.size
  return { blob: keep ? file : blob, before: file.size, after: keep ? file.size : blob.size, pictures: { found: media.length, shrunk } }
}

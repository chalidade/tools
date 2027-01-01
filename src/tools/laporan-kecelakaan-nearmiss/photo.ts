import { decodeImage } from '@/lib/image'

/** A photo scaled to at most `max` px as a JPEG data URL, kept in memory only. */
export async function loadPhoto(file: File, max = 1200) {
  const img = await decodeImage(file)
  const k = Math.min(1, max / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * k)
  c.height = Math.round(img.height * k)
  const g = c.getContext('2d')!
  g.fillStyle = '#fff'
  g.fillRect(0, 0, c.width, c.height)
  g.drawImage(img.source, 0, 0, c.width, c.height)
  img.close()
  return c.toDataURL('image/jpeg', 0.82)
}

/** PNG bytes → data URL, so a printed page does not depend on blob: URLs. */
export function pngDataUrl(png: Uint8Array) {
  let s = ''
  for (let i = 0; i < png.length; i += 0x8000) s += String.fromCharCode(...png.subarray(i, i + 0x8000))
  return `data:image/png;base64,${btoa(s)}`
}

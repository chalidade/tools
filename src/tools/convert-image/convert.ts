// Converts pictures between formats in the browser: decode (HEIC via wasm,
// everything else with the browser), draw, encode. Nothing is uploaded.

import { canvasBlob, decodeImage, isSvg, newCanvas } from '@/lib/image'
import { decodeHeic, isHeic } from './heic'

export type Target = 'image/jpeg' | 'image/png' | 'image/webp'

const EXT: Record<Target, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

export function targetName(file: File, target: Target) {
  return file.name.replace(/\.[^.]+$/, '') + '.' + EXT[target]
}

export interface Converted {
  blob: Blob
  width: number
  height: number
}

/** Longest side an SVG is rendered at; bigger canvases fail on phones. */
const MAX_SIDE = 8192

/**
 * PNG/WebP/AVIF/HEIC/… → the chosen format. JPG has no transparency, so it is flattened onto white.
 * `svgScale` multiplies an SVG's own size: it is a vector, so it is drawn again sharp at that size.
 */
export async function convertImage(file: File, target: Target, quality: number, svgScale = 1): Promise<Converted> {
  const canvas = await draw(file, svgScale)
  if (target === 'image/jpeg') {
    const flat = newCanvas(canvas.width, canvas.height)
    const ctx = flat.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, flat.width, flat.height)
    ctx.drawImage(canvas, 0, 0)
    return { blob: await canvasBlob(flat, target, quality), width: flat.width, height: flat.height }
  }
  const blob = await canvasBlob(canvas, target, target === 'image/png' ? undefined : quality)
  // Old Safari answers PNG when it cannot encode WebP.
  if (blob.type !== target) throw new Error('encode')
  return { blob, width: canvas.width, height: canvas.height }
}

async function draw(file: File, svgScale: number) {
  if (isHeic(file)) {
    const pixels = await decodeHeic(file)
    const canvas = newCanvas(pixels.width, pixels.height)
    canvas.getContext('2d')!.putImageData(pixels, 0, 0)
    return canvas
  }
  const img = await decodeImage(file)
  try {
    const scale = isSvg(file) ? Math.min(svgScale, MAX_SIDE / Math.max(img.width, img.height, 1)) : 1
    const canvas = newCanvas(Math.max(1, Math.round(img.width * scale)), Math.max(1, Math.round(img.height * scale)))
    canvas.getContext('2d')!.drawImage(img.source, 0, 0, canvas.width, canvas.height)
    return canvas
  } finally {
    img.close()
  }
}

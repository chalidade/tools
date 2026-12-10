// One-call background removal for other tools (profile photos, thumbnails):
// the U²-Net-P mask with a light edge clean-up, applied as alpha.

import { newCanvas } from '@/lib/image'

/** Returns a new canvas with the background made transparent. */
export async function cutOut(photo: HTMLCanvasElement): Promise<HTMLCanvasElement> {
  const { segment } = await import('./segment')
  const { refine } = await import('./mask')
  const { width: W, height: H } = photo
  const rgba = photo.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, W, H).data
  const mask = refine(await segment(rgba, W, H), W, H, 1, 1)
  const out = newCanvas(W, H)
  const d = new ImageData(new Uint8ClampedArray(rgba), W, H)
  for (let i = 0; i < mask.length; i++) d.data[i * 4 + 3] = (mask[i] * d.data[i * 4 + 3]) / 255
  out.getContext('2d')!.putImageData(d, 0, 0)
  return out
}

/** A copy of a cut-out with a solid outline of `width` px around its shape. */
export function outlined(cut: HTMLCanvasElement, width: number, color: string): HTMLCanvasElement {
  const pad = Math.ceil(width) + 2
  const out = newCanvas(cut.width + pad * 2, cut.height + pad * 2)
  const ctx = out.getContext('2d')!
  if (width > 0) {
    const sil = newCanvas(cut.width, cut.height)
    const sctx = sil.getContext('2d')!
    sctx.drawImage(cut, 0, 0)
    sctx.globalCompositeOperation = 'source-in'
    sctx.fillStyle = color
    sctx.fillRect(0, 0, sil.width, sil.height)
    const steps = Math.max(16, Math.round(width * 2))
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2
      ctx.drawImage(sil, pad + Math.cos(a) * width, pad + Math.sin(a) * width)
    }
  }
  ctx.drawImage(cut, pad, pad)
  return out
}

/** Decodes a photo into a canvas no larger than `max` on its long side. */
export async function photoCanvas(file: File, max: number) {
  const { decodeImage } = await import('@/lib/image')
  const img = await decodeImage(file)
  try {
    const k = Math.min(1, max / Math.max(img.width, img.height))
    const c = newCanvas(Math.round(img.width * k), Math.round(img.height * k))
    c.getContext('2d')!.drawImage(img.source, 0, 0, c.width, c.height)
    return c
  } finally {
    img.close()
  }
}

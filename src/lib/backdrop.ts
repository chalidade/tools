// Pictures as video backgrounds: cover-fit drawing and a blur that works in
// every browser (Safari has no canvas filter).

import { newCanvas, type DecodedImage } from '@/lib/image'

/** Draws the picture to fill the box, cropped in the middle; `zoom` ≥ 1 enlarges it, dx/dy (−1…1) slide it within what is cropped. */
export function drawCover(ctx: CanvasRenderingContext2D, img: Pick<DecodedImage, 'source' | 'width' | 'height'>, w: number, h: number, zoom = 1, dx = 0, dy = 0) {
  const k = Math.max(w / img.width, h / img.height) * zoom
  const iw = img.width * k
  const ih = img.height * k
  ctx.drawImage(img.source, (w - iw) / 2 + (dx * (iw - w)) / 2, (h - ih) / 2 + (dy * (ih - h)) / 2, iw, ih)
}

/** The picture, covering w × h and strongly blurred: shrunk to a few pixels, then doubled back up. */
export function blurredCover(img: Pick<DecodedImage, 'source' | 'width' | 'height'>, w: number, h: number) {
  // Halve step by step, or fine detail turns into noise.
  let at = newCanvas(w / 2, h / 2)
  drawCover(at.getContext('2d')!, img, at.width, at.height)
  while (Math.min(at.width, at.height) > 24) at = scaled(at, at.width / 2, at.height / 2)
  while (at.width < w) at = scaled(at, Math.min(w, at.width * 2), Math.min(h, at.height * 2))
  return at.width === w && at.height === h ? at : scaled(at, w, h)
}

function scaled(src: HTMLCanvasElement, w: number, h: number) {
  const out = newCanvas(w, h)
  const ctx = out.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(src, 0, 0, out.width, out.height)
  return out
}

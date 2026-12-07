// Drawing a WhatsApp sticker: 512 × 512, transparent, the subject fitted with
// a margin, an optional white outline (the cut-out stamped around a circle)
// and drop shadow, and an optional caption with a thick dark outline.
// WhatsApp wants static stickers as WebP under 100 KB.

import { canvasBlob, newCanvas } from '@/lib/image'

export const SIZE = 512
export const MAX_BYTES = 100 * 1024
const MARGIN = 16

export interface StickerOptions {
  /** Outline width in px of the 512 canvas; 0 = none. */
  outline: number
  shadow: boolean
  top: string
  bottom: string
}

/** Smallest box holding every pixel with alpha above 8. Null when the picture is empty. */
export function opaqueBounds(data: Uint8ClampedArray, w: number, h: number) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (data[(y * w + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }
}

/** The cut-out (any size, transparent where removed) → the finished 512² sticker. */
export function drawSticker(cutout: HTMLCanvasElement, o: StickerOptions): HTMLCanvasElement {
  const data = cutout.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, cutout.width, cutout.height).data
  const box = opaqueBounds(data, cutout.width, cutout.height) ?? { x: 0, y: 0, w: cutout.width, h: cutout.height }
  const capTop = o.top.trim() ? 78 : 0
  const capBottom = o.bottom.trim() ? 78 : 0
  const pad = MARGIN + o.outline
  const availW = SIZE - 2 * pad
  const availH = SIZE - 2 * pad - capTop - capBottom
  const k = Math.min(availW / box.w, availH / box.h)
  const dw = box.w * k
  const dh = box.h * k
  const dx = (SIZE - dw) / 2
  const dy = pad + capTop + (availH - dh) / 2

  const out = newCanvas(SIZE, SIZE)
  const ctx = out.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'

  // The subject placed on its own layer; with an outline, its white shape is
  // stamped around a circle underneath it.
  const layer = newCanvas(SIZE, SIZE)
  const l = layer.getContext('2d')!
  l.imageSmoothingQuality = 'high'
  if (o.outline > 0) {
    const sil = newCanvas(SIZE, SIZE)
    const s = sil.getContext('2d')!
    s.drawImage(cutout, box.x, box.y, box.w, box.h, dx, dy, dw, dh)
    s.globalCompositeOperation = 'source-in'
    s.fillStyle = '#fff'
    s.fillRect(0, 0, SIZE, SIZE)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2
      l.drawImage(sil, Math.cos(a) * o.outline, Math.sin(a) * o.outline)
    }
    l.drawImage(sil, 0, 0)
  }
  l.drawImage(cutout, box.x, box.y, box.w, box.h, dx, dy, dw, dh)
  if (o.shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.35)'
    ctx.shadowBlur = 10
    ctx.shadowOffsetY = 4
  }
  ctx.drawImage(layer, 0, 0)
  ctx.shadowColor = 'transparent'

  const caption = (text: string, y: number) => {
    const t = text.trim()
    if (!t) return
    let size = 60
    ctx.font = `800 ${size}px Geist, system-ui, sans-serif`
    while (size > 20 && ctx.measureText(t).width > SIZE - 32) {
      size -= 2
      ctx.font = `800 ${size}px Geist, system-ui, sans-serif`
    }
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    ctx.lineWidth = Math.max(4, size / 6)
    ctx.strokeStyle = '#111'
    ctx.strokeText(t, SIZE / 2, y)
    ctx.fillStyle = '#fff'
    ctx.fillText(t, SIZE / 2, y)
  }
  caption(o.top, MARGIN + capTop / 2)
  caption(o.bottom, SIZE - MARGIN - capBottom / 2)
  return out
}

/** WebP under WhatsApp's 100 KB, lowering quality as needed. Throws 'webp' where the browser cannot encode WebP. */
export async function encodeSticker(canvas: HTMLCanvasElement): Promise<Blob> {
  let last: Blob | null = null
  for (const q of [0.92, 0.85, 0.75, 0.65, 0.5, 0.35, 0.2]) {
    const blob = await canvasBlob(canvas, 'image/webp', q)
    if (blob.type !== 'image/webp') throw new Error('webp')
    last = blob
    if (blob.size <= MAX_BYTES) return blob
  }
  return last!
}

/** 96 × 96 PNG tray icon for a sticker pack, from the first sticker. */
export function trayIcon(sticker: HTMLCanvasElement) {
  const c = newCanvas(96, 96)
  const ctx = c.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(sticker, 0, 0, 96, 96)
  return canvasBlob(c, 'image/png')
}

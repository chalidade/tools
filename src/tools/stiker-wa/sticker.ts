// Builds a WhatsApp-sized sticker: the cut-out subject centred on a 512×512
// transparent canvas, with an optional white outline, shadow and caption, then
// WebP-encoded under WhatsApp's 100 KB limit for static stickers.

import { canvasBlob, newCanvas } from '@/lib/image'

export const SIZE = 512
export const LIMIT = 100 * 1024

export interface StickerOpts {
  outline: number // px, 0 = none
  shadow: boolean
  top: string
  bottom: string
}

/** A white silhouette of the cut-out, used to paint the outline. */
function silhouette(cut: HTMLCanvasElement) {
  const c = newCanvas(cut.width, cut.height)
  const ctx = c.getContext('2d')!
  ctx.drawImage(cut, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, c.width, c.height)
  return c
}

function caption(ctx: CanvasRenderingContext2D, text: string, y: number, maxW: number) {
  const s = text.trim().toUpperCase()
  if (!s) return
  let size = 64
  const font = (n: number) => `900 ${n}px Impact, "Arial Black", Arial, sans-serif`
  ctx.font = font(size)
  while (size > 18 && ctx.measureText(s).width > maxW) ctx.font = font((size -= 2))
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.lineWidth = Math.max(4, size / 7)
  ctx.strokeStyle = '#000'
  ctx.fillStyle = '#fff'
  ctx.strokeText(s, SIZE / 2, y, maxW)
  ctx.fillText(s, SIZE / 2, y, maxW)
}

/** Centres `cut` (transparent PNG-like canvas) on the sticker canvas. */
export function composeSticker(cut: HTMLCanvasElement, o: StickerOpts) {
  const out = newCanvas(SIZE, SIZE)
  const ctx = out.getContext('2d')!
  const pad = 12 + o.outline + (o.shadow ? 6 : 0)
  const topRoom = o.top.trim() ? 56 : 0
  const bottomRoom = o.bottom.trim() ? 56 : 0
  const boxW = SIZE - 2 * pad
  const boxH = SIZE - 2 * pad - topRoom - bottomRoom
  const k = Math.min(boxW / cut.width, boxH / cut.height)
  const w = cut.width * k
  const h = cut.height * k
  const x = (SIZE - w) / 2
  const y = pad + topRoom + (boxH - h) / 2
  if (o.outline > 0) {
    const white = silhouette(cut)
    ctx.save()
    if (o.shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.45)'
      ctx.shadowBlur = 8
      ctx.shadowOffsetY = 3
    }
    const steps = 32
    for (const r of [o.outline, o.outline * 0.66, o.outline * 0.33]) {
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2
        ctx.drawImage(white, x + Math.cos(a) * r, y + Math.sin(a) * r, w, h)
      }
    }
    ctx.restore()
  } else if (o.shadow) {
    ctx.save()
    ctx.shadowColor = 'rgba(0,0,0,0.45)'
    ctx.shadowBlur = 8
    ctx.shadowOffsetY = 3
    ctx.drawImage(cut, x, y, w, h)
    ctx.restore()
  }
  ctx.drawImage(cut, x, y, w, h)
  caption(ctx, o.top, 34, SIZE - 24)
  caption(ctx, o.bottom, SIZE - 34, SIZE - 24)
  return out
}

/** Highest-quality WebP that fits `limit` bytes, found by bisection; null if the browser cannot write WebP. */
export async function encodeWebp(c: HTMLCanvasElement, limit = LIMIT): Promise<{ blob: Blob; quality: number } | null> {
  const probe = await canvasBlob(c, 'image/webp', 0.9)
  if (probe.type !== 'image/webp') return null
  if (probe.size <= limit) {
    // Try the top quality too, it may still fit.
    const best = await canvasBlob(c, 'image/webp', 1)
    return best.size <= limit ? { blob: best, quality: 1 } : { blob: probe, quality: 0.9 }
  }
  let lo = 0.05
  let hi = 0.9
  let best: { blob: Blob; quality: number } | null = null
  for (let i = 0; i < 7; i++) {
    const mid = (lo + hi) / 2
    const blob = await canvasBlob(c, 'image/webp', mid)
    if (blob.size <= limit) {
      best = { blob, quality: mid }
      lo = mid
    } else hi = mid
  }
  return best ?? { blob: await canvasBlob(c, 'image/webp', 0.05), quality: 0.05 }
}

/** The 96×96 PNG tray icon sticker-pack apps ask for (≤ 50 KB). */
export async function trayIcon(c: HTMLCanvasElement) {
  const t = newCanvas(96, 96)
  t.getContext('2d')!.drawImage(c, 0, 0, 96, 96)
  return canvasBlob(t, 'image/png')
}

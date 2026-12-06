// Text boxes drawn over a photo: meme-style outlined text, shadow and a backing
// plate. Sizes are fractions of the photo's height and positions are fractions
// of its width/height, so the same boxes draw at preview size and at full size.

import { wrapText } from '@/tools/kwitansi/doc'

export interface Box {
  id: number
  text: string
  /** Centre, 0–1 of the width / height. */
  x: number
  y: number
  /** Font size as a fraction of the photo height. */
  size: number
  color: string
  /** Outline thickness, 0–10 (0 = none). */
  stroke: number
  strokeColor: string
  shadow: boolean
  bg: boolean
  bgColor: string
  upper: boolean
  /** Meme face (Impact) or a plain bold sans. */
  meme: boolean
}

export interface Placed {
  id: number
  /** Hit area in canvas pixels. */
  x: number
  y: number
  w: number
  h: number
}

export const newBox = (id: number, patch: Partial<Box> = {}): Box => ({
  id,
  text: '',
  x: 0.5,
  y: 0.5,
  size: 0.09,
  color: '#ffffff',
  stroke: 6,
  strokeColor: '#000000',
  shadow: false,
  bg: false,
  bgColor: '#000000',
  upper: true,
  meme: true,
  ...patch,
})

/** Top and bottom captions, the classic meme layout. */
export const memeBoxes = (): Box[] => [newBox(1, { y: 0.1 }), newBox(2, { y: 0.9 })]

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

export const fontFor = (b: Box, px: number) =>
  b.meme ? `${px}px Impact, "Arial Black", "Helvetica Neue", Arial, sans-serif` : `700 ${px}px "Geist", "Helvetica Neue", Arial, sans-serif`

/** Splits a box's text into lines that fit 92% of the width. */
export function boxLines(ctx: CanvasRenderingContext2D, b: Box, W: number, px: number): string[] {
  ctx.font = fontFor(b, px)
  const text = b.upper ? b.text.toUpperCase() : b.text
  return wrapText(text, (s) => ctx.measureText(s).width, W * 0.92).filter((l, _i, a) => l || a.length > 1)
}

/** Draws every box on a canvas already holding the photo; returns where each one landed. */
export function drawBoxes(ctx: CanvasRenderingContext2D, boxes: Box[], W: number, H: number): Placed[] {
  const placed: Placed[] = []
  ctx.save()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  for (const b of boxes) {
    if (!b.text.trim()) continue
    const px = Math.max(8, b.size * H)
    const lines = boxLines(ctx, b, W, px)
    const lh = px * 1.12
    const h = lines.length * lh
    const w = Math.max(...lines.map((l) => ctx.measureText(l).width), 1)
    const cx = clamp(b.x, 0, 1) * W
    const cy = clamp(b.y, 0, 1) * H
    const top = cy - h / 2
    const pad = px * 0.22
    if (b.bg) {
      ctx.fillStyle = b.bgColor
      ctx.fillRect(cx - w / 2 - pad, top - pad * 0.5, w + pad * 2, h + pad)
    }
    ctx.font = fontFor(b, px)
    lines.forEach((l, i) => {
      const ly = top + lh * (i + 0.5)
      if (b.shadow) {
        ctx.shadowColor = 'rgba(0,0,0,0.75)'
        ctx.shadowBlur = px * 0.12
        ctx.shadowOffsetX = px * 0.04
        ctx.shadowOffsetY = px * 0.06
      }
      if (b.stroke > 0) {
        ctx.lineWidth = (px * b.stroke) / 22
        ctx.strokeStyle = b.strokeColor
        ctx.strokeText(l, cx, ly)
      }
      ctx.shadowColor = 'transparent'
      ctx.fillStyle = b.color
      ctx.fillText(l, cx, ly)
    })
    placed.push({ id: b.id, x: cx - w / 2 - pad, y: top - pad, w: w + pad * 2, h: h + pad * 2 })
  }
  ctx.restore()
  return placed
}

/** The topmost box under a point (later boxes draw on top). */
export function hitBox(placed: Placed[], x: number, y: number): number | null {
  for (let i = placed.length - 1; i >= 0; i--) {
    const p = placed[i]
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return p.id
  }
  return null
}

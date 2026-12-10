// YouTube thumbnail layers, drawn in order on a 1280 × 720 canvas.

export const W = 1280
export const H = 720

export type Kind = 'subject' | 'text' | 'arrow' | 'circle' | 'emoji'

export interface Layer {
  id: number
  kind: Kind
  /** Centre, fractions of the canvas. */
  x: number
  y: number
  /** Height as a fraction of the canvas height (text: line height). */
  size: number
  /** Degrees. */
  rot: number
  color: string
  stroke: string
  /** Outline width, % of size. */
  strokeW: number
  text: string
}

export interface Background {
  kind: 'photo' | 'color' | 'gradient'
  c1: string
  c2: string
  /** 0–60 % darkening over a photo. */
  dim: number
}

type Img = CanvasImageSource & { width: number; height: number }

const FONT = (px: number) => `900 ${px}px Impact, "Arial Black", system-ui, sans-serif`

export function layerBox(ctx: CanvasRenderingContext2D, l: Layer, subject: Img | null) {
  const h = l.size * H
  if (l.kind === 'text') {
    ctx.font = FONT(h)
    const lines = l.text.split('\n')
    const w = Math.max(...lines.map((s) => ctx.measureText(s.toUpperCase()).width), 10)
    return { w, h: h * 1.05 * lines.length }
  }
  if (l.kind === 'subject' && subject) return { w: (subject.width / subject.height) * h, h }
  if (l.kind === 'arrow') return { w: h * 1.6, h: h * 0.8 }
  return { w: h, h }
}

export function drawBackground(ctx: CanvasRenderingContext2D, bg: Background, photo: Img | null) {
  if (bg.kind === 'photo' && photo) {
    const s = Math.max(W / photo.width, H / photo.height)
    ctx.drawImage(photo, (W - photo.width * s) / 2, (H - photo.height * s) / 2, photo.width * s, photo.height * s)
    if (bg.dim) {
      ctx.fillStyle = `rgba(0,0,0,${bg.dim / 100})`
      ctx.fillRect(0, 0, W, H)
    }
  } else if (bg.kind === 'gradient') {
    const g = ctx.createLinearGradient(0, 0, W, H)
    g.addColorStop(0, bg.c1)
    g.addColorStop(1, bg.c2)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
  } else {
    ctx.fillStyle = bg.c1
    ctx.fillRect(0, 0, W, H)
  }
}

export function drawLayer(ctx: CanvasRenderingContext2D, l: Layer, subject: Img | null) {
  const { w, h } = layerBox(ctx, l, subject)
  ctx.save()
  ctx.translate(l.x * W, l.y * H)
  ctx.rotate((l.rot * Math.PI) / 180)
  const sw = (l.strokeW / 100) * l.size * H
  if (l.kind === 'subject' && subject) {
    ctx.shadowColor = 'rgba(0,0,0,0.45)'
    ctx.shadowBlur = 24
    ctx.drawImage(subject, -w / 2, -h / 2, w, h)
  } else if (l.kind === 'text') {
    const px = l.size * H
    ctx.font = FONT(px)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    const lines = l.text.toUpperCase().split('\n')
    lines.forEach((s, i) => {
      const y = (i - (lines.length - 1) / 2) * px * 1.05
      if (sw > 0) {
        ctx.lineWidth = sw * 2
        ctx.strokeStyle = l.stroke
        ctx.strokeText(s, 0, y)
      }
      ctx.shadowColor = 'rgba(0,0,0,0.35)'
      ctx.shadowOffsetY = px * 0.05
      ctx.shadowBlur = px * 0.08
      ctx.fillStyle = l.color
      ctx.fillText(s, 0, y)
      ctx.shadowColor = 'transparent'
    })
  } else if (l.kind === 'arrow') {
    // A fat arrow pointing right; rotate it to aim.
    const p = new Path2D()
    p.moveTo(-w / 2, -h * 0.18)
    p.lineTo(w * 0.12, -h * 0.18)
    p.lineTo(w * 0.12, -h / 2)
    p.lineTo(w / 2, 0)
    p.lineTo(w * 0.12, h / 2)
    p.lineTo(w * 0.12, h * 0.18)
    p.lineTo(-w / 2, h * 0.18)
    p.closePath()
    ctx.lineJoin = 'round'
    if (sw > 0) {
      ctx.lineWidth = sw * 2
      ctx.strokeStyle = l.stroke
      ctx.stroke(p)
    }
    ctx.fillStyle = l.color
    ctx.fill(p)
  } else if (l.kind === 'circle') {
    ctx.beginPath()
    ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2)
    if (sw > 0) {
      ctx.lineWidth = Math.max(4, h * 0.07) + sw
      ctx.strokeStyle = l.stroke
      ctx.stroke()
    }
    ctx.lineWidth = Math.max(4, h * 0.07)
    ctx.strokeStyle = l.color
    ctx.stroke()
  } else if (l.kind === 'emoji') {
    ctx.font = `${h * 0.85}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(l.text, 0, h * 0.04)
  }
  ctx.restore()
}

/** Topmost layer under the point (canvas px), or null. */
export function hitTest(ctx: CanvasRenderingContext2D, layers: Layer[], px: number, py: number, subject: Img | null) {
  for (let i = layers.length - 1; i >= 0; i--) {
    const l = layers[i]
    const { w, h } = layerBox(ctx, l, subject)
    const a = (-l.rot * Math.PI) / 180
    const dx = px - l.x * W
    const dy = py - l.y * H
    const rx = dx * Math.cos(a) - dy * Math.sin(a)
    const ry = dx * Math.sin(a) + dy * Math.cos(a)
    if (Math.abs(rx) <= w / 2 + 10 && Math.abs(ry) <= h / 2 + 10) return l
  }
  return null
}

/** YouTube's duration badge sits bottom-right; keep text out of it. */
export function drawDurationBadge(ctx: CanvasRenderingContext2D) {
  const bw = W * 0.11
  const bh = H * 0.075
  const m = W * 0.012
  ctx.save()
  ctx.fillStyle = 'rgba(0,0,0,0.8)'
  ctx.beginPath()
  ctx.roundRect(W - bw - m, H - bh - m, bw, bh, 8)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.font = `600 ${bh * 0.55}px system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('12:34', W - bw / 2 - m, H - bh / 2 - m)
  ctx.restore()
}

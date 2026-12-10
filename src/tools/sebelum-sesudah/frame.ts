// One frame of the before/after slider: "after" fills the frame, "before"
// shows up to the divider, which sweeps back and forth.

export interface SliderOpts {
  dir: 'h' | 'v'
  /** Seconds for one full sweep there and back. */
  period: number
  labels: boolean
  beforeText: string
  afterText: string
}

export interface Pic {
  source: CanvasImageSource
  width: number
  height: number
}

/** Divider position (0–1) at time t: eased sweep between 8% and 92%. */
export const dividerAt = (t: number, period: number) => 0.5 - 0.42 * Math.cos((2 * Math.PI * t) / period)

/** Both photos fill W × H the same way (cover, centred), so they line up. */
function drawCover(ctx: CanvasRenderingContext2D, p: Pic, W: number, H: number) {
  const s = Math.max(W / p.width, H / p.height)
  const sw = W / s
  const sh = H / s
  ctx.drawImage(p.source, (p.width - sw) / 2, (p.height - sh) / 2, sw, sh, 0, 0, W, H)
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, align: CanvasTextAlign, size: number) {
  if (!text) return
  ctx.font = `700 ${size}px system-ui, "Segoe UI", Helvetica, Arial, sans-serif`
  ctx.textAlign = align
  ctx.textBaseline = 'top'
  const w = ctx.measureText(text).width
  const pad = size * 0.45
  const bx = align === 'left' ? x : x - w - pad * 2
  ctx.fillStyle = 'rgba(0,0,0,0.55)'
  ctx.beginPath()
  ctx.roundRect(bx, y, w + pad * 2, size + pad * 1.4, size * 0.35)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.fillText(text, align === 'left' ? x + pad : x - pad, y + pad * 0.75)
}

export function drawSlider(ctx: CanvasRenderingContext2D, before: Pic, after: Pic, W: number, H: number, pos: number, o: SliderOpts) {
  drawCover(ctx, after, W, H)
  ctx.save()
  ctx.beginPath()
  if (o.dir === 'h') ctx.rect(0, 0, W * pos, H)
  else ctx.rect(0, 0, W, H * pos)
  ctx.clip()
  drawCover(ctx, before, W, H)
  ctx.restore()

  const line = Math.max(2, Math.round(Math.min(W, H) / 220))
  const knob = Math.min(W, H) / 22
  ctx.fillStyle = '#fff'
  ctx.shadowColor = 'rgba(0,0,0,0.35)'
  ctx.shadowBlur = line * 3
  const cx = o.dir === 'h' ? W * pos : W / 2
  const cy = o.dir === 'h' ? H / 2 : H * pos
  if (o.dir === 'h') ctx.fillRect(cx - line / 2, 0, line, H)
  else ctx.fillRect(0, cy - line / 2, W, line)
  ctx.beginPath()
  ctx.arc(cx, cy, knob, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0
  // Two small arrows in the knob.
  ctx.fillStyle = '#111'
  const a = knob * 0.42
  ctx.beginPath()
  if (o.dir === 'h') {
    ctx.moveTo(cx - a * 0.3, cy - a)
    ctx.lineTo(cx - a * 1.3, cy)
    ctx.lineTo(cx - a * 0.3, cy + a)
    ctx.moveTo(cx + a * 0.3, cy - a)
    ctx.lineTo(cx + a * 1.3, cy)
    ctx.lineTo(cx + a * 0.3, cy + a)
  } else {
    ctx.moveTo(cx - a, cy - a * 0.3)
    ctx.lineTo(cx, cy - a * 1.3)
    ctx.lineTo(cx + a, cy - a * 0.3)
    ctx.moveTo(cx - a, cy + a * 0.3)
    ctx.lineTo(cx, cy + a * 1.3)
    ctx.lineTo(cx + a, cy + a * 0.3)
  }
  ctx.fill()

  if (o.labels) {
    const size = Math.round(Math.min(W, H) / 24)
    const m = size * 0.8
    label(ctx, o.beforeText, m, m, 'left', size)
    if (o.dir === 'h') label(ctx, o.afterText, W - m, m, 'right', size)
    else label(ctx, o.afterText, m, H - m - size * 1.7, 'left', size)
  }
}

/** Photos side by side (or stacked), each with its label. */
export function drawSideBySide(ctx: CanvasRenderingContext2D, before: Pic, after: Pic, W: number, H: number, o: SliderOpts) {
  const gap = Math.round(Math.min(W, H) / 100)
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, W, H)
  const halfW = o.dir === 'h' ? (W - gap) / 2 : W
  const halfH = o.dir === 'h' ? H : (H - gap) / 2
  const parts: [Pic, string, number, number][] = [
    [before, o.beforeText, 0, 0],
    [after, o.afterText, o.dir === 'h' ? halfW + gap : 0, o.dir === 'h' ? 0 : halfH + gap],
  ]
  for (const [p, text, x, y] of parts) {
    ctx.save()
    ctx.translate(x, y)
    ctx.beginPath()
    ctx.rect(0, 0, halfW, halfH)
    ctx.clip()
    drawCover(ctx, p, halfW, halfH)
    if (o.labels) {
      const size = Math.round(Math.min(halfW, halfH) / 14)
      label(ctx, text, size * 0.8, size * 0.8, 'left', size)
    }
    ctx.restore()
  }
}

/** Output size: the before photo's shape, long side `max`, even numbers (H.264 needs them). */
export function frameSize(p: Pic, max: number) {
  const s = Math.min(1, max / Math.max(p.width, p.height))
  const even = (v: number) => Math.max(2, Math.round((v * s) / 2) * 2)
  return { W: even(p.width), H: even(p.height) }
}

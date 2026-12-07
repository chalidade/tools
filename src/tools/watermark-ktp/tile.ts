// Layout, wording and drawing of the repeated diagonal watermark.

/** "Hanya untuk <tujuan> · 10 November 2026" — the date is optional. */
export function watermarkText(purpose: string, date: string | null, prefix: string) {
  const p = purpose.trim()
  const head = p ? `${prefix} ${p}` : prefix
  return date ? `${head} · ${date}` : head
}

/**
 * Centres of text tiles that cover a w×h image once the whole tile grid is
 * rotated by `angle` (radians) around the image centre. The grid is laid out
 * in the rotated frame, covering the image's bounding circle; odd rows are
 * shifted half a step so the pattern does not look like columns.
 */
export function tileCenters(w: number, h: number, tileW: number, tileH: number, gapX: number, gapY: number) {
  const stepX = Math.max(1, tileW + gapX)
  const stepY = Math.max(1, tileH + gapY)
  const r = Math.hypot(w, h) / 2 + stepX
  const rows = Math.ceil(r / stepY)
  const cols = Math.ceil(r / stepX)
  const out: { x: number; y: number }[] = []
  for (let j = -rows; j <= rows; j++) {
    const shift = (((j % 2) + 2) % 2) * (stepX / 2)
    for (let i = -cols; i <= cols; i++) out.push({ x: i * stepX + shift, y: j * stepY })
  }
  return out
}

export const ID_MARK_COLORS = { gray: '128,128,128', black: '0,0,0', white: '255,255,255', red: '220,38,38' } as const
export type IdMarkColor = keyof typeof ID_MARK_COLORS

export interface IdMarkOptions {
  text: string
  /** Font size, % of the picture's shorter side. */
  size: number
  /** Degrees. */
  angle: number
  /** 0–100. */
  opacity: number
  /** 0–100. */
  spacing: number
  color: IdMarkColor
}

/**
 * Draws `img` at `scale` onto `canvas` (resized to fit) and covers it with the
 * repeated diagonal `o.text`. Colours other than gray get a thin contrasting
 * outline so the text stays readable on both light and dark parts.
 */
export function drawIdWatermark(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  img: { source: CanvasImageSource; width: number; height: number },
  scale: number,
  o: IdMarkOptions,
) {
  const W = Math.max(1, Math.round(img.width * scale))
  const H = Math.max(1, Math.round(img.height * scale))
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D
  ctx.drawImage(img.source, 0, 0, W, H)
  if (!o.text.trim()) return
  const fontPx = Math.max(8, (Math.min(W, H) * o.size) / 100)
  ctx.font = `600 ${fontPx}px Geist, system-ui, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const tw = ctx.measureText(o.text).width
  const gap = (o.spacing / 100) * fontPx * 3
  const centers = tileCenters(W, H, tw, fontPx, gap, gap)
  ctx.save()
  ctx.translate(W / 2, H / 2)
  ctx.rotate((o.angle * Math.PI) / 180)
  ctx.fillStyle = `rgba(${ID_MARK_COLORS[o.color]},${o.opacity / 100})`
  if (o.color !== 'gray') {
    ctx.strokeStyle = `rgba(${o.color === 'white' ? '0,0,0' : '255,255,255'},${(o.opacity / 100) * 0.5})`
    ctx.lineWidth = Math.max(1, fontPx / 14)
    ctx.lineJoin = 'round'
  }
  for (const c of centers) {
    if (o.color !== 'gray') ctx.strokeText(o.text, c.x, c.y)
    ctx.fillText(o.text, c.x, c.y)
  }
  ctx.restore()
}

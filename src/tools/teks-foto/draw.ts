// Text boxes on a photo. Positions and sizes are fractions of the picture, so
// the same boxes draw identically on the small preview and the full photo.

export interface TextBox {
  id: number
  text: string
  /** Centre of the box, 0…1 of the picture's width/height. */
  x: number
  y: number
  /** Font size, % of the picture's width. */
  size: number
  /** Widest a line may get before wrapping, % of the picture's width. */
  width: number
  font: 'sans' | 'serif' | 'meme' | 'mono'
  color: string
  /** Outline thickness, % of the font size (0 = none). */
  outline: number
  outlineColor: string
  shadow: boolean
  /** Background box behind the text. */
  background: 'none' | 'box'
  backgroundColor: string
  upper: boolean
  align: 'left' | 'center' | 'right'
}

export const FONTS: Record<TextBox['font'], string> = {
  sans: '700 {s}px Geist, system-ui, sans-serif',
  serif: '700 {s}px Georgia, "Times New Roman", serif',
  meme: '900 {s}px Impact, "Arial Black", "Helvetica Neue", Arial, sans-serif',
  mono: '700 {s}px "Geist Mono", ui-monospace, monospace',
}

export function newBox(id: number, patch: Partial<TextBox> = {}): TextBox {
  return {
    id,
    text: '',
    x: 0.5,
    y: 0.5,
    size: 8,
    width: 90,
    font: 'sans',
    color: '#ffffff',
    outline: 0,
    outlineColor: '#000000',
    shadow: true,
    background: 'none',
    backgroundColor: '#000000',
    upper: false,
    align: 'center',
    ...patch,
  }
}

/** Classic meme: white capitals with a heavy black outline, top and bottom. */
export const memeBoxes = (firstId: number, top: string, bottom: string): TextBox[] =>
  [0.1, 0.9].map((y, i) =>
    newBox(firstId + i, { y, font: 'meme', size: 9, outline: 16, shadow: false, upper: true, text: i === 0 ? top : bottom }),
  )

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const out: string[] = []
  for (const para of text.split('\n')) {
    let line = ''
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word
      if (line && ctx.measureText(next).width > max) {
        out.push(line)
        line = word
      } else line = next
    }
    out.push(line)
  }
  return out
}

/** Bounds of a drawn box in canvas px, for hit-testing and the selection frame. */
export interface Bounds {
  x: number
  y: number
  w: number
  h: number
}

/** Draws one box on a W×H canvas and returns where it went. */
export function drawBox(ctx: CanvasRenderingContext2D, b: TextBox, W: number, H: number): Bounds {
  const size = Math.max(4, (b.size / 100) * W)
  ctx.font = FONTS[b.font].replace('{s}', String(size))
  ctx.textBaseline = 'middle'
  ctx.textAlign = b.align
  const text = b.upper ? b.text.toUpperCase() : b.text
  const lines = wrap(ctx, text || ' ', (b.width / 100) * W)
  const lh = size * 1.15
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width), size * 0.5)
  const cx = b.x * W
  const cy = b.y * H
  const top = cy - (lines.length * lh) / 2
  const pad = size * 0.25
  const bounds = { x: cx - widest / 2 - pad, y: top - pad, w: widest + 2 * pad, h: lines.length * lh + 2 * pad }
  const ax = b.align === 'left' ? bounds.x + pad : b.align === 'right' ? bounds.x + bounds.w - pad : cx

  if (b.background === 'box') {
    ctx.fillStyle = b.backgroundColor
    const r = size * 0.2
    ctx.beginPath()
    ctx.roundRect(bounds.x, bounds.y, bounds.w, bounds.h, r)
    ctx.fill()
  }
  ctx.save()
  if (b.shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.55)'
    ctx.shadowBlur = size * 0.15
    ctx.shadowOffsetY = size * 0.05
  }
  lines.forEach((l, i) => {
    const y = top + lh * (i + 0.5)
    if (b.outline > 0) {
      ctx.lineJoin = 'round'
      ctx.miterLimit = 2
      ctx.lineWidth = (b.outline / 100) * size * 2
      ctx.strokeStyle = b.outlineColor
      ctx.strokeText(l, ax, y)
      ctx.shadowColor = 'transparent'
    }
    ctx.fillStyle = b.color
    ctx.fillText(l, ax, y)
  })
  ctx.restore()
  return bounds
}

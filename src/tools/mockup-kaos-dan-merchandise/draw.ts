// Draws simple product mockups (t-shirt, mug, tote bag) on a canvas with
// the customer's design placed in the print area. Shapes are vector paths
// in a 1000×1000 box, shaded with gradients; the mug wraps the design
// around a cylinder by drawing it in thin vertical slices.

export type Product = 'kaos' | 'mug' | 'totebag'

export interface Placement {
  scale: number // 0.2–1.2 of the print area width
  dx: number // −1…1 of the print area
  dy: number
}

export interface Design {
  source: CanvasImageSource
  width: number
  height: number
}

const AREA: Record<Product, { x: number; y: number; w: number; h: number }> = {
  kaos: { x: 335, y: 250, w: 330, h: 420 },
  mug: { x: 250, y: 300, w: 380, h: 400 },
  totebag: { x: 280, y: 420, w: 440, h: 440 },
}

function shirt() {
  const p = new Path2D('M330 110 Q500 190 670 110 L860 180 L970 400 L835 455 L785 385 L785 935 Q500 955 215 935 L215 385 L165 455 L30 400 L140 180 Z')
  return p
}

function shade(ctx: CanvasRenderingContext2D, path: Path2D, color: string, x0: number, x1: number) {
  ctx.fillStyle = color
  ctx.fill(path)
  ctx.save()
  ctx.clip(path)
  const g = ctx.createLinearGradient(x0, 0, x1, 0)
  g.addColorStop(0, 'rgba(0,0,0,0.22)')
  g.addColorStop(0.18, 'rgba(0,0,0,0.04)')
  g.addColorStop(0.5, 'rgba(255,255,255,0.06)')
  g.addColorStop(0.82, 'rgba(0,0,0,0.04)')
  g.addColorStop(1, 'rgba(0,0,0,0.25)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 1000, 1000)
  ctx.restore()
}

function placeRect(product: Product, d: Design, pl: Placement) {
  const a = AREA[product]
  const w = a.w * pl.scale
  const h = (w * d.height) / d.width
  const fit = h > a.h ? a.h / h : 1
  const W = w * fit
  const H = h * fit
  return { x: a.x + (a.w - W) / 2 + (pl.dx * a.w) / 2, y: a.y + (product === 'kaos' ? 0 : (a.h - H) / 2) + (pl.dy * a.h) / 2, w: W, h: H }
}

export function drawMockup(canvas: HTMLCanvasElement, product: Product, color: string, bg: string, design: Design | null, pl: Placement) {
  const S = 1200
  canvas.width = S
  canvas.height = S
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, S, S)
  ctx.save()
  ctx.scale(S / 1000, S / 1000)
  const dark = luminance(color) < 0.45
  const blend: GlobalCompositeOperation = dark ? 'source-over' : 'multiply'

  // soft floor shadow
  ctx.save()
  ctx.filter = 'blur(18px)'
  ctx.fillStyle = 'rgba(0,0,0,0.18)'
  ctx.beginPath()
  ctx.ellipse(500, 955, 360, 26, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  if (product === 'kaos') {
    const p = shirt()
    shade(ctx, p, color, 215, 785)
    // collar
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.18)'
    ctx.lineWidth = 14
    ctx.beginPath()
    ctx.moveTo(335, 118)
    ctx.quadraticCurveTo(500, 200, 665, 118)
    ctx.stroke()
    ctx.lineWidth = 3
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'
    for (const [x1, y1, x2, y2] of [[215, 385, 300, 395], [785, 385, 700, 395]]) {
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }
    if (design) {
      const r = placeRect('kaos', design, pl)
      ctx.save()
      ctx.clip(p)
      ctx.globalCompositeOperation = blend
      ctx.globalAlpha = dark ? 0.95 : 0.92
      ctx.drawImage(design.source, r.x, r.y, r.w, r.h)
      ctx.restore()
    }
  } else if (product === 'totebag') {
    ctx.lineWidth = 34
    ctx.strokeStyle = color
    for (const x of [330, 670]) {
      ctx.beginPath()
      ctx.moveTo(x - 60, 360)
      ctx.bezierCurveTo(x - 60, 120, x + 60, 120, x + 60, 360)
      ctx.stroke()
    }
    ctx.lineWidth = 34
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'
    for (const x of [330, 670]) {
      ctx.beginPath()
      ctx.moveTo(x - 60, 360)
      ctx.bezierCurveTo(x - 60, 120, x + 60, 120, x + 60, 360)
      ctx.stroke()
    }
    const p = new Path2D('M200 340 L800 340 L830 930 L170 930 Z')
    shade(ctx, p, color, 170, 830)
    if (design) {
      const r = placeRect('totebag', design, pl)
      ctx.save()
      ctx.clip(p)
      ctx.globalCompositeOperation = blend
      ctx.drawImage(design.source, r.x, r.y, r.w, r.h)
      ctx.restore()
    }
    ctx.fillStyle = 'rgba(0,0,0,0.08)'
    ctx.fillRect(200, 340, 600, 18)
  } else {
    // mug: handle, body, rim
    ctx.lineWidth = 46
    ctx.strokeStyle = color
    ctx.beginPath()
    ctx.ellipse(720, 500, 110, 150, 0, -Math.PI / 2, Math.PI / 2)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'
    ctx.stroke()
    const body = new Path2D('M220 260 L700 260 L700 860 Q460 900 220 860 Z')
    ctx.fillStyle = color
    ctx.fill(body)
    if (design) {
      const r = placeRect('mug', design, pl)
      ctx.save()
      ctx.clip(body)
      ctx.globalCompositeOperation = blend
      // cylinder: map each output column to the design by asin
      const cx = 460
      const R = 240
      const slices = 160
      for (let i = 0; i < slices; i++) {
        const x0 = 220 + (i * 480) / slices
        const x1 = 220 + ((i + 1) * 480) / slices
        const u0 = (Math.asin(Math.max(-1, Math.min(1, (x0 - cx) / R))) / (Math.PI / 2)) * R + cx
        const u1 = (Math.asin(Math.max(-1, Math.min(1, (x1 - cx) / R))) / (Math.PI / 2)) * R + cx
        // design-space columns that land on this slice
        const s0 = ((u0 - r.x) / r.w) * design.width
        const s1 = ((u1 - r.x) / r.w) * design.width
        const a = Math.max(0, s0)
        const b = Math.min(design.width, s1)
        if (b <= a) continue
        const ox0 = x0 + ((a - s0) / (s1 - s0)) * (x1 - x0)
        const ox1 = x0 + ((b - s0) / (s1 - s0)) * (x1 - x0)
        ctx.drawImage(design.source, a, 0, b - a, design.height, ox0, r.y, ox1 - ox0 + 0.6, r.h)
      }
      ctx.restore()
    }
    ctx.save()
    ctx.clip(body)
    const g = ctx.createLinearGradient(220, 0, 700, 0)
    g.addColorStop(0, 'rgba(0,0,0,0.35)')
    g.addColorStop(0.25, 'rgba(255,255,255,0.18)')
    g.addColorStop(0.32, 'rgba(255,255,255,0.05)')
    g.addColorStop(0.75, 'rgba(0,0,0,0.05)')
    g.addColorStop(1, 'rgba(0,0,0,0.4)')
    ctx.fillStyle = g
    ctx.fillRect(200, 240, 520, 680)
    ctx.restore()
    ctx.fillStyle = shadeHex(color, -0.25)
    ctx.beginPath()
    ctx.ellipse(460, 260, 240, 34, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = shadeHex(color, -0.45)
    ctx.beginPath()
    ctx.ellipse(460, 264, 218, 26, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function luminance(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16)
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255
}
function shadeHex(hex: string, k: number) {
  const n = parseInt(hex.replace('#', ''), 16)
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + (k < 0 ? c * k : (255 - c) * k))))
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`
}

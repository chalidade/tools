// Draws a property listing flyer on a canvas: photos, sale/rent badge,
// price, specs, location, description and the agent's contact bar.

import { drawLines, fitText, wrapText } from '@/lib/canvas-text'

export type Format = 'feed' | 'story' | 'a4'
export const SIZES: Record<Format, [number, number]> = { feed: [1080, 1350], story: [1080, 1920], a4: [1240, 1754] }

export interface Listing {
  mode: string // "DIJUAL" / "DISEWAKAN"
  title: string
  price: string
  priceNote: string
  specs: string[]
  location: string
  description: string
  agent: string
  phone: string
  office: string
  accent: string
}

export interface Photo {
  source: CanvasImageSource
  width: number
  height: number
}

const SANS = 'Geist, system-ui, sans-serif'

function cover(ctx: CanvasRenderingContext2D, p: Photo, x: number, y: number, w: number, h: number) {
  const s = Math.max(w / p.width, h / p.height)
  const sw = w / s
  const sh = h / s
  ctx.drawImage(p.source, (p.width - sw) / 2, (p.height - sh) / 2, sw, sh, x, y, w, h)
}

/** Dark text or white text, whichever reads better on `hex`. */
export function inkOn(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16)
  const l = 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)
  return l > 150 ? '#111111' : '#ffffff'
}

export function drawListing(canvas: HTMLCanvasElement, f: Format, d: Listing, photos: Photo[]) {
  const [W, H] = SIZES[f]
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const pad = Math.round(W * 0.055)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, W, H)

  // photos
  const photoH = Math.round(H * (f === 'story' ? 0.5 : f === 'a4' ? 0.42 : 0.5))
  ctx.fillStyle = '#e5e5e5'
  ctx.fillRect(0, 0, W, photoH)
  const [main, ...rest] = photos
  if (main) {
    if (rest.length) {
      const mainW = Math.round(W * 0.68)
      cover(ctx, main, 0, 0, mainW, photoH)
      const thumbs = rest.slice(0, 3)
      const th = (photoH - (thumbs.length - 1) * 6) / thumbs.length
      thumbs.forEach((p, i) => cover(ctx, p, mainW + 6, i * (th + 6), W - mainW - 6, th))
    } else cover(ctx, main, 0, 0, W, photoH)
  } else {
    ctx.fillStyle = '#999'
    ctx.font = `600 ${W * 0.035}px ${SANS}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('FOTO', W / 2, photoH / 2)
  }

  // badge
  if (d.mode.trim()) {
    ctx.font = `800 ${W * 0.034}px ${SANS}`
    const bw = ctx.measureText(d.mode.toUpperCase()).width + W * 0.05
    const bh = W * 0.065
    ctx.fillStyle = d.accent
    ctx.fillRect(pad, pad, bw, bh)
    ctx.fillStyle = inkOn(d.accent)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(d.mode.toUpperCase(), pad + bw / 2, pad + bh / 2 + 2)
  }

  // text block
  const footH = Math.round(W * 0.13)
  let y = photoH + pad * 0.8
  const tw = W - pad * 2
  ctx.fillStyle = d.accent === '#ffffff' ? '#111' : d.accent
  const price = fitText(ctx, d.price || 'Rp —', (px) => `800 ${px}px ${SANS}`, tw, W * 0.2, W * 0.085, 24, 1.1)
  ctx.fillStyle = '#111111'
  ctx.font = `800 ${price.px}px ${SANS}`
  y = drawLines(ctx, price.lines, pad, y, tw, price.px, 'left', 1.1)
  if (d.priceNote.trim()) {
    ctx.font = `500 ${W * 0.028}px ${SANS}`
    ctx.fillStyle = '#666'
    y = drawLines(ctx, [d.priceNote], pad, y + 4, tw, W * 0.028, 'left') + 4
  }
  y += W * 0.02
  const title = fitText(ctx, d.title || '', (px) => `700 ${px}px ${SANS}`, tw, W * 0.16, W * 0.05, 20, 1.2)
  ctx.fillStyle = '#111'
  y = drawLines(ctx, title.lines, pad, y, tw, title.px, 'left') + W * 0.025

  // spec chips
  const specs = d.specs.filter((s) => s.trim())
  if (specs.length) {
    ctx.font = `600 ${W * 0.03}px ${SANS}`
    let x = pad
    const ch = W * 0.06
    for (const s of specs) {
      const cw = ctx.measureText(s).width + W * 0.04
      if (x + cw > W - pad) {
        x = pad
        y += ch + 10
      }
      ctx.fillStyle = '#f1f1f1'
      ctx.beginPath()
      ctx.roundRect(x, y, cw, ch, ch / 2)
      ctx.fill()
      ctx.fillStyle = '#222'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(s, x + cw / 2, y + ch / 2 + 1)
      x += cw + 10
    }
    y += ch + W * 0.03
  }
  if (d.location.trim()) {
    ctx.font = `500 ${W * 0.032}px ${SANS}`
    ctx.fillStyle = '#333'
    const lines = wrapText(ctx, `📍 ${d.location}`, tw).slice(0, 2)
    y = drawLines(ctx, lines, pad, y, tw, W * 0.032, 'left', 1.3) + W * 0.02
  }
  const room = H - footH - pad * 0.6 - y
  if (d.description.trim() && room > W * 0.06) {
    ctx.font = `400 ${W * 0.028}px ${SANS}`
    ctx.fillStyle = '#444'
    const lh = W * 0.028 * 1.4
    const lines = wrapText(ctx, d.description, tw).slice(0, Math.floor(room / lh))
    drawLines(ctx, lines, pad, y, tw, W * 0.028, 'left', 1.4)
  }

  // agent bar
  ctx.fillStyle = d.accent
  ctx.fillRect(0, H - footH, W, footH)
  ctx.fillStyle = inkOn(d.accent)
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.font = `700 ${W * 0.036}px ${SANS}`
  ctx.fillText(d.agent || '', pad, H - footH / 2 - (d.office ? W * 0.02 : 0))
  if (d.office) {
    ctx.font = `500 ${W * 0.026}px ${SANS}`
    ctx.fillText(d.office, pad, H - footH / 2 + W * 0.025)
  }
  if (d.phone) {
    ctx.textAlign = 'right'
    ctx.font = `800 ${W * 0.04}px ${SANS}`
    ctx.fillText(`WA ${d.phone}`, W - pad, H - footH / 2)
  }
}

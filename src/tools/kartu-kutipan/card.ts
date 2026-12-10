// Quote cards in our own typographic styles. Deliberately not shaped like
// any platform's post (no fake tweets or chats).

import { drawLines, fitText } from '@/lib/canvas-text'

export type Style = 'classic' | 'bold' | 'minimal' | 'band'
export type Ratio = 'story' | 'feed' | 'square'
export const SIZES: Record<Ratio, [number, number]> = { story: [1080, 1920], feed: [1080, 1350], square: [1080, 1080] }
export type BgKind = 'color' | 'gradient' | 'photo'

export interface CardOpts {
  quote: string
  author: string
  handle: string
  style: Style
  bg: BgKind
  c1: string
  c2: string
  ink: string
  accent: string
  /** Darkening over a photo, 0–80 %. */
  dim: number
}

const SERIF = (w: number) => (px: number) => `${w} ${px}px Georgia, "Times New Roman", serif`
const SANS = (w: number) => (px: number) => `${w} ${px}px system-ui, "Segoe UI", Helvetica, Arial, sans-serif`
const MONO = (w: number) => (px: number) => `${w} ${px}px ui-monospace, Menlo, Consolas, monospace`

function background(ctx: CanvasRenderingContext2D, W: number, H: number, o: CardOpts, photo: (CanvasImageSource & { width: number; height: number }) | null) {
  if (o.bg === 'photo' && photo) {
    const s = Math.max(W / photo.width, H / photo.height)
    ctx.drawImage(photo, (W - photo.width * s) / 2, (H - photo.height * s) / 2, photo.width * s, photo.height * s)
    ctx.fillStyle = `rgba(0,0,0,${o.dim / 100})`
    ctx.fillRect(0, 0, W, H)
  } else if (o.bg === 'gradient') {
    const g = ctx.createLinearGradient(0, 0, W, H)
    g.addColorStop(0, o.c1)
    g.addColorStop(1, o.c2)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
  } else {
    ctx.fillStyle = o.c1
    ctx.fillRect(0, 0, W, H)
  }
}

export function drawCard(ctx: CanvasRenderingContext2D, W: number, H: number, o: CardOpts, photo: (CanvasImageSource & { width: number; height: number }) | null) {
  background(ctx, W, H, o, photo)
  const m = W * 0.1
  const boxW = W - m * 2
  const quote = o.quote.trim() || '…'
  const by = [o.author.trim() && `— ${o.author.trim()}`, o.handle.trim()].filter(Boolean)
  // The quote sits in the middle part, leaving the top and bottom for app UI on stories.
  const top = H * (H > W * 1.5 ? 0.2 : 0.14)
  const bottom = H * (H > W * 1.5 ? 0.78 : 0.84)
  ctx.fillStyle = o.ink

  if (o.style === 'classic') {
    ctx.font = SERIF(700)(W * 0.3)
    ctx.fillStyle = o.accent
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillText('“', W / 2, top - W * 0.06)
    const { px, lines } = fitText(ctx, quote, SERIF(400), boxW, (bottom - top) * 0.72, 88, 28, 1.3)
    const blockH = lines.length * px * 1.3
    const y0 = top + W * 0.18 + ((bottom - top) * 0.72 - blockH) / 2 - W * 0.05
    ctx.fillStyle = o.ink
    ctx.font = SERIF(400)(px)
    const end = drawLines(ctx, lines, m, Math.max(top + W * 0.16, y0), boxW, px, 'center', 1.3)
    ctx.font = SANS(600)(W * 0.034)
    ctx.globalAlpha = 0.85
    drawLines(ctx, by, m, end + px * 0.8, boxW, W * 0.034, 'center', 1.5)
    ctx.globalAlpha = 1
  } else if (o.style === 'bold') {
    ctx.fillStyle = o.accent
    ctx.fillRect(m, top, W * 0.12, W * 0.018)
    const { px, lines } = fitText(ctx, quote, SANS(800), boxW, (bottom - top) * 0.75, 120, 32, 1.12)
    ctx.fillStyle = o.ink
    ctx.font = SANS(800)(px)
    const end = drawLines(ctx, lines, m, top + W * 0.06, boxW, px, 'left', 1.12)
    ctx.font = SANS(600)(W * 0.036)
    ctx.fillStyle = o.accent
    drawLines(ctx, by, m, end + px * 0.5, boxW, W * 0.036, 'left', 1.5)
  } else if (o.style === 'minimal') {
    const { px, lines } = fitText(ctx, quote, MONO(500), boxW, (bottom - top) * 0.7, 64, 24, 1.45)
    const blockH = lines.length * px * 1.45
    const y = (H - blockH) / 2 - W * 0.03
    ctx.font = MONO(500)(px)
    const end = drawLines(ctx, lines, m, y, boxW, px, 'left', 1.45)
    ctx.font = MONO(400)(W * 0.03)
    ctx.globalAlpha = 0.7
    drawLines(ctx, by, m, end + px, boxW, W * 0.03, 'left', 1.5)
    ctx.globalAlpha = 1
  } else {
    // Band: the quote on a solid strip across the card.
    const { px, lines } = fitText(ctx, quote, SANS(700), boxW - W * 0.08, (bottom - top) * 0.6, 90, 28, 1.2)
    const blockH = lines.length * px * 1.2
    const bandH = blockH + W * 0.16
    const y = (H - bandH) / 2
    ctx.fillStyle = o.accent
    ctx.fillRect(0, y, W, bandH)
    ctx.fillStyle = o.ink
    ctx.font = SANS(700)(px)
    drawLines(ctx, lines, m + W * 0.04, y + W * 0.08, boxW - W * 0.08, px, 'left', 1.2)
    ctx.font = SANS(600)(W * 0.034)
    ctx.fillStyle = o.bg === 'photo' ? '#ffffff' : o.ink
    drawLines(ctx, by, m, y + bandH + W * 0.04, boxW, W * 0.034, 'left', 1.5)
  }
}

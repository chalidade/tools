// Carousel slides: text split into slides, drawn with one of our own templates.

import { luminance, parseColor } from '../color-picker/color'
import { drawLines, fitText, wrapText } from '@/lib/canvas-text'

export interface Slide {
  title: string
  points: string[]
}

export type TemplateId = 'minimal' | 'bold' | 'dark' | 'card'
export type Ratio = '1:1' | '4:5'
export const SIZES: Record<Ratio, [number, number]> = { '1:1': [1080, 1080], '4:5': [1080, 1350] }

export interface Brand {
  color: string
  name: string
  handle: string
  avatar: CanvasImageSource | null
  numbers: boolean
  swipe: string
}

/** Blank line = new slide; first line of a block = its title; the rest are points. */
export function fromBlocks(text: string): Slide[] {
  return text
    .split(/\n\s*\n/)
    .map((b) => b.split('\n').map((l) => l.trim()).filter(Boolean))
    .filter((b) => b.length)
    .map(([title, ...rest]) => ({ title, points: rest.map((p) => p.replace(/^([-•*]|\d+[.)])\s*/, '')) }))
}

/** Any text: the first line is the cover, the rest is cut at sentence ends into slides of about `max` characters. */
export function autoSplit(text: string, max = 200): Slide[] {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  if (!lines.length) return []
  const [cover, ...rest] = lines
  const sentences = rest.join(' ').match(/[^.!?]+[.!?]*/g)?.map((s) => s.trim()).filter(Boolean) ?? []
  const slides: Slide[] = [{ title: cover, points: [] }]
  let cur = ''
  for (const s of sentences) {
    if (cur && cur.length + s.length + 1 > max) {
      slides.push({ title: '', points: [cur] })
      cur = s
    } else cur = cur ? `${cur} ${s}` : s
  }
  if (cur) slides.push({ title: '', points: [cur] })
  return slides
}

const SANS = (w: number) => (px: number) => `${w} ${px}px system-ui, "Segoe UI", Helvetica, Arial, sans-serif`

function palette(t: TemplateId, brand: string) {
  const rgb = parseColor(brand) ?? { r: 200, g: 245, b: 96 }
  const onBrand = luminance(rgb) > 0.45 ? '#111111' : '#ffffff'
  switch (t) {
    case 'minimal':
      return { bg: '#f7f7f5', text: '#151515', muted: '#6b6b6b', accent: brand, title: '#151515' }
    case 'bold':
      return { bg: brand, text: onBrand, muted: onBrand, accent: onBrand, title: onBrand }
    case 'dark':
      return { bg: '#111111', text: '#f2f2f2', muted: '#9a9a9a', accent: brand, title: brand }
    case 'card':
      return { bg: brand, text: '#151515', muted: '#6b6b6b', accent: brand, title: '#151515' }
  }
}

export function drawSlide(ctx: CanvasRenderingContext2D, W: number, H: number, slide: Slide, index: number, total: number, t: TemplateId, b: Brand) {
  const p = palette(t, b.color)
  ctx.fillStyle = p.bg
  ctx.fillRect(0, 0, W, H)
  let m = 96
  if (t === 'card') {
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.roundRect(48, 48, W - 96, H - 96, 40)
    ctx.fill()
    m = 120
  }
  if (t === 'minimal') {
    ctx.fillStyle = p.accent
    ctx.fillRect(m, m - 30, 90, 12)
  }

  // Header: avatar, name and handle.
  let top = m
  if (b.name || b.handle || b.avatar) {
    let x = m
    if (b.avatar) {
      ctx.save()
      ctx.beginPath()
      ctx.arc(m + 36, top + 36, 36, 0, Math.PI * 2)
      ctx.clip()
      const src = b.avatar as CanvasImageSource & { width: number; height: number }
      const s = Math.max(72 / src.width, 72 / src.height)
      ctx.drawImage(src, m + 36 - (src.width * s) / 2, top + 36 - (src.height * s) / 2, src.width * s, src.height * s)
      ctx.restore()
      x += 92
    }
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    ctx.fillStyle = p.text
    ctx.font = SANS(700)(30)
    ctx.fillText(b.name, x, top + 6)
    ctx.fillStyle = p.muted
    ctx.font = SANS(500)(26)
    ctx.fillText(b.handle, x, top + 42)
    top += 120
  } else top += 20

  const bottom = H - m - 60
  const boxW = W - m * 2
  const cover = index === 0 && slide.title && !slide.points.length
  if (cover) {
    const { px, lines } = fitText(ctx, slide.title, SANS(800), boxW, bottom - top, 120, 40, 1.1)
    const blockH = lines.length * px * 1.1
    ctx.fillStyle = p.title
    drawLines(ctx, lines, m, top + (bottom - top - blockH) / 2, boxW, px, 'left', 1.1)
  } else {
    let y = top + 20
    if (slide.title) {
      const { px, lines } = fitText(ctx, slide.title, SANS(800), boxW, (bottom - top) * 0.4, 84, 36, 1.12)
      ctx.fillStyle = p.title
      y = drawLines(ctx, lines, m, y, boxW, px, 'left', 1.12) + 36
    }
    const body = slide.points
    if (body.length) {
      const bullets = body.length > 1
      const text = body.join('\n')
      const indent = bullets ? 52 : 0
      const { px } = fitText(ctx, text, SANS(500), boxW - indent, bottom - y, 52, 24, 1.35)
      ctx.font = SANS(500)(px)
      for (const point of body) {
        const lines = wrapText(ctx, point, boxW - indent)
        if (bullets) {
          ctx.fillStyle = p.accent === p.bg ? p.text : p.accent
          ctx.beginPath()
          ctx.arc(m + 14, y + px * 0.62, px * 0.18, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = p.text
        y = drawLines(ctx, lines, m + indent, y, boxW - indent, px, 'left', 1.35) + px * 0.5
      }
    }
  }

  // Footer: slide number and the swipe hint.
  ctx.textBaseline = 'alphabetic'
  ctx.font = `600 28px ui-monospace, Menlo, Consolas, monospace`
  ctx.fillStyle = p.muted
  ctx.textAlign = 'left'
  if (b.numbers) ctx.fillText(`${index + 1}/${total}`, m, H - m + 8)
  if (index < total - 1 && b.swipe) {
    ctx.textAlign = 'right'
    ctx.font = SANS(700)(30)
    ctx.fillStyle = p.text
    ctx.fillText(`${b.swipe} →`, W - m, H - m + 8)
  }
}

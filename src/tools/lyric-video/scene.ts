// One lyric video, laid out for a frame size: draw(ctx, t) paints any moment
// of the song, for the live preview and for the export alike.

import { blurredCover, drawCover } from '@/lib/backdrop'
import { fitText, wrapText } from '@/lib/canvas-text'
import { newCanvas, type DecodedImage } from '@/lib/image'
import { lineAt, type Line } from '@/tools/karaoke/lrc'

export type Layout = 'scroll' | 'single'
export type FontId = 'sans' | 'serif' | 'mono'

export const FONTS: Record<FontId, string> = {
  sans: '"Geist", system-ui, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  mono: '"Geist Mono", ui-monospace, monospace',
}

export interface Style {
  layout: Layout
  font: FontId
  /** 0.6–1.5, relative to the usual size. */
  size: number
  align: 'left' | 'center'
  background: string
  text: string
  accent: string
  /** Only with a picture. */
  blur: boolean
  /** 0–0.9, darkens or tints the picture with the background colour. */
  shade: number
  title: string
  artist: string
}

const FADE = 0.35
const LINE = 1.22

interface Block {
  lines: string[]
  /** Top and height within the whole scroll. */
  y: number
  h: number
}

export class LyricScene {
  private w: number
  private h: number
  private lines: Line[]
  private style: Style
  private back: HTMLCanvasElement
  private pad: number
  private px: number
  private blocks: Block[] | null = null
  private fits = new Map<number, { px: number; lines: string[] }>()

  constructor(w: number, h: number, lines: Line[], style: Style, picture: DecodedImage | null) {
    this.w = w
    this.h = h
    this.lines = lines
    this.style = style
    const short = Math.min(w, h)
    this.pad = Math.round(short * 0.09)
    this.px = Math.round(short * 0.075 * style.size)

    this.back = newCanvas(w, h)
    const ctx = this.back.getContext('2d')!
    ctx.fillStyle = style.background
    ctx.fillRect(0, 0, w, h)
    if (picture) {
      if (style.blur) ctx.drawImage(blurredCover(picture, w, h), 0, 0)
      else drawCover(ctx, picture, w, h)
      ctx.globalAlpha = style.shade
      ctx.fillRect(0, 0, w, h)
    }
  }

  private font = (px: number) => `700 ${px}px ${FONTS[this.style.font]}`

  draw(ctx: CanvasRenderingContext2D, t: number) {
    const { style, w, h, pad } = this
    ctx.globalAlpha = 1
    ctx.drawImage(this.back, 0, 0)
    ctx.textBaseline = 'middle'
    ctx.textAlign = style.align
    const x = style.align === 'left' ? pad : w / 2
    const foot = style.title || style.artist ? this.px * 1.9 : 0
    const i = lineAt(this.lines, t)
    const area = h - foot
    if (style.layout === 'single') this.single(ctx, t, i, x, area)
    else this.scroll(ctx, t, i, x, area)

    if (foot) {
      const px = Math.round(Math.min(w, h) * 0.034)
      const y = h - pad - px * (style.title && style.artist ? 1.4 : 0)
      ctx.globalAlpha = 1
      ctx.fillStyle = style.text
      const max = w - 2 * pad
      if (style.title) {
        ctx.font = `600 ${px}px ${FONTS[style.font]}`
        ctx.fillText(style.title, x, y, max)
      }
      if (style.artist) {
        ctx.globalAlpha = 0.65
        ctx.font = `400 ${Math.round(px * 0.88)}px ${FONTS[style.font]}`
        ctx.fillText(style.artist, x, h - pad, max)
      }
      ctx.globalAlpha = 1
    }
  }

  private single(ctx: CanvasRenderingContext2D, t: number, i: number, x: number, area: number) {
    const line = this.lines[i]
    if (!line?.text) return
    const { w, pad, px: base } = this
    let fit = this.fits.get(i)
    if (!fit) {
      fit = fitText(ctx, line.text, this.font, w - 2 * pad, area - 2 * pad, Math.round(base * 1.5), 12, LINE)
      this.fits.set(i, fit)
    }
    const since = t - line.t!
    const next = this.lines[i + 1]?.t ?? Infinity
    const p = ease(Math.min(since / FADE, 1))
    ctx.globalAlpha = Math.min(p, Math.max(0, Math.min(1, (next - t) / 0.12)))
    ctx.fillStyle = this.style.text
    ctx.font = this.font(fit.px)
    const top = area / 2 - (fit.lines.length * fit.px * LINE) / 2 + (1 - p) * fit.px * 0.35
    fit.lines.forEach((l, k) => ctx.fillText(l, x, top + (k + 0.5) * fit.px * LINE))
    ctx.globalAlpha = 1
  }

  private scroll(ctx: CanvasRenderingContext2D, t: number, i: number, x: number, area: number) {
    const { px, pad, w, style } = this
    ctx.font = this.font(px)
    if (!this.blocks) {
      let y = 0
      this.blocks = this.lines.map((l) => {
        const lines = l.text ? wrapText(ctx, l.text, w - 2 * pad) : []
        const block = { lines, y, h: lines.length * px * LINE }
        // A pause in the song takes half a line.
        y += (block.h || px * 0.5) + px * 0.55
        return block
      })
    }
    const middle = (k: number) => {
      const b = this.blocks![Math.max(0, k)]
      return b.y + b.h / 2
    }
    if (!this.blocks.length) return
    const p = i < 0 ? 1 : ease(Math.min(1, (t - this.lines[i].t!) / FADE))
    const at = middle(i - 1) + (middle(i) - middle(i - 1)) * p
    const centre = area * 0.46
    this.blocks.forEach((b, k) => {
      const y = centre + b.y - at
      if (y > area || y + b.h < 0) return
      // Lines fade towards the top and bottom edges.
      const far = Math.abs(y + b.h / 2 - centre) / (area / 2)
      const fade = Math.max(0, 1 - far ** 2)
      const lit = k === i ? p : k === i - 1 ? 1 - p : 0
      ctx.globalAlpha = fade * (0.38 + 0.62 * lit)
      ctx.fillStyle = lit > 0.5 ? style.accent : style.text
      b.lines.forEach((l, n) => ctx.fillText(l, x, y + (n + 0.5) * px * LINE))
    })
    ctx.globalAlpha = 1
  }
}

const ease = (p: number) => 1 - (1 - Math.max(0, p)) ** 3

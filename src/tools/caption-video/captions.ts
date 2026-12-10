// Word timings and caption drawing. Whisper gives timed segments; each
// word gets a share of its segment by its length (a simple alignment that
// lands close for steady speech), and the person can fix times and text.

import type { Segment } from '../transkrip/whisper'
import type { Cue } from '../subtitle/subtitle'

export interface Word {
  text: string
  start: number
  end: number
}

export interface CaptionStyle {
  /** Words shown together. */
  perScreen: 1 | 2 | 3
  /** Light up the word being spoken. */
  highlight: boolean
  font: 'sans' | 'serif' | 'mono' | 'rounded'
  /** Text height, % of the frame's shorter side. */
  size: number
  color: string
  accent: string
  /** Outline thickness, % of the text height. */
  outline: number
  position: 'top' | 'middle' | 'bottom'
  upper: boolean
}

export const FONTS: Record<CaptionStyle['font'], string> = {
  sans: '800 100px system-ui, "Segoe UI", Helvetica, Arial, sans-serif',
  serif: '700 100px Georgia, "Times New Roman", serif',
  mono: '700 100px ui-monospace, Menlo, Consolas, monospace',
  rounded: '800 100px ui-rounded, "Arial Rounded MT Bold", "Trebuchet MS", sans-serif',
}

export function wordsOf(segments: Segment[]): Word[] {
  const out: Word[] = []
  for (const s of segments) {
    const parts = s.text.trim().split(/\s+/).filter(Boolean)
    if (!parts.length) continue
    // Weight by letters plus a little per word, so short words still get time.
    const weights = parts.map((p) => p.length + 2)
    const total = weights.reduce((a, b) => a + b, 0)
    let t = s.start
    parts.forEach((p, i) => {
      const d = ((s.end - s.start) * weights[i]) / total
      out.push({ text: p, start: t, end: t + d })
      t += d
    })
  }
  return out
}

/** Words grouped as they appear on screen: up to `n` per screen, a new screen at a pause or sentence end. */
export function screens(words: Word[], n: number): Word[][] {
  const out: Word[][] = []
  let cur: Word[] = []
  words.forEach((w, i) => {
    const prev = words[i - 1]
    if (cur.length && (cur.length >= n || (prev && w.start - prev.end > 0.6) || /[.!?]$/.test(prev?.text ?? ''))) {
      out.push(cur)
      cur = []
    }
    cur.push(w)
  })
  if (cur.length) out.push(cur)
  return out
}

export function toCues(words: Word[], n: number): Cue[] {
  return screens(words, n).map((g) => ({ start: g[0].start, end: g[g.length - 1].end, text: g.map((w) => w.text).join(' ') }))
}

/** Draws the caption for time t over a W × H frame. */
export function drawCaption(ctx: CanvasRenderingContext2D, W: number, H: number, groups: Word[][], t: number, s: CaptionStyle) {
  const g = groups.find((x) => t >= x[0].start && t < x[x.length - 1].end + 0.05)
  if (!g) return
  const px = (Math.min(W, H) * s.size) / 100
  ctx.save()
  ctx.font = FONTS[s.font]
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  const k = px / 100
  const texts = g.map((w) => (s.upper ? w.text.toUpperCase() : w.text))
  const space = ctx.measureText(' ').width * k
  const widths = texts.map((x) => ctx.measureText(x).width * k)
  // Wrap to lines that fit 88% of the width.
  const maxW = W * 0.88
  const lines: number[][] = [[]]
  let lw = 0
  widths.forEach((w, i) => {
    const line = lines[lines.length - 1]
    if (line.length && lw + space + w > maxW) {
      lines.push([i])
      lw = w
    } else {
      line.push(i)
      lw += (line.length > 1 ? space : 0) + w
    }
  })
  const lineH = px * 1.2
  // Bottom sits above the apps' caption area; top below their header.
  const cy = s.position === 'top' ? H * 0.2 : s.position === 'middle' ? H * 0.5 : H * 0.68
  let y = cy - ((lines.length - 1) * lineH) / 2
  for (const line of lines) {
    const total = line.reduce((a, i, j) => a + widths[i] + (j ? space : 0), 0)
    let x = (W - total) / 2
    for (const i of line) {
      const w = g[i]
      const active = s.highlight && t >= w.start && t < w.end
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(k, k)
      if (s.outline > 0) {
        // outline is % of the text height; drawn in the 100 px font space.
        ctx.lineWidth = s.outline * 2
        ctx.strokeStyle = '#000'
        ctx.strokeText(texts[i], 0, 0)
      }
      ctx.fillStyle = active ? s.accent : s.color
      ctx.fillText(texts[i], 0, 0)
      ctx.restore()
      x += widths[i] + space
    }
    y += lineH
  }
  ctx.restore()
}

// Text layout helpers for tools that draw text on a canvas.

/** Splits text into lines that fit maxWidth with the context's current font. Keeps the author's line breaks. */
export function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const out: string[] = []
  for (const para of text.split('\n')) {
    const words = para.split(/\s+/).filter(Boolean)
    if (!words.length) {
      out.push('')
      continue
    }
    let line = ''
    for (const w of words) {
      const next = line ? `${line} ${w}` : w
      if (line && ctx.measureText(next).width > maxWidth) {
        out.push(line)
        line = w
      } else line = next
      // A single word wider than the box: break it by letters.
      while (ctx.measureText(line).width > maxWidth && line.length > 1) {
        let cut = line.length - 1
        while (cut > 1 && ctx.measureText(line.slice(0, cut)).width > maxWidth) cut--
        out.push(line.slice(0, cut))
        line = line.slice(cut)
      }
    }
    out.push(line)
  }
  return out
}

/**
 * The largest font size (px, ≤ max) at which `text` wraps into the box.
 * `font(px)` builds the CSS font string for a size.
 */
export function fitText(ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, boxW: number, boxH: number, max: number, min = 12, lineHeight = 1.2) {
  for (let px = max; px >= min; px -= Math.max(1, Math.round(px * 0.06))) {
    ctx.font = font(px)
    const lines = wrapText(ctx, text, boxW)
    if (lines.length * px * lineHeight <= boxH) return { px, lines }
  }
  ctx.font = font(min)
  return { px: min, lines: wrapText(ctx, text, boxW) }
}

/** Draws `lines` from top y, aligned in a box starting at x with width w. Returns the y after the last line. */
export function drawLines(ctx: CanvasRenderingContext2D, lines: string[], x: number, y: number, w: number, px: number, align: 'left' | 'center' | 'right', lineHeight = 1.2) {
  ctx.textBaseline = 'top'
  ctx.textAlign = align
  const ax = align === 'left' ? x : align === 'center' ? x + w / 2 : x + w
  lines.forEach((l, i) => ctx.fillText(l, ax, y + i * px * lineHeight))
  return y + lines.length * px * lineHeight
}

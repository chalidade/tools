// Draws a moodboard on a canvas: title, a justified grid of photos, a colour
// palette strip with hex codes, and short notes (materials). The same canvas
// is the preview and the PNG.

import { wrapText } from '@/lib/canvas-text'

export interface Photo {
  id: string
  bitmap: ImageBitmap | HTMLImageElement
  w: number
  h: number
}

export interface BoardSpec {
  title: string
  subtitle: string
  photos: Photo[]
  colors: string[]
  notes: string[]
  width: number
  dark: boolean
  gap: number
}

/** Rows of photos scaled to the same height that fill the width (like a "justified" gallery). */
function justify(photos: Photo[], width: number, gap: number, target: number) {
  const rows: { items: Photo[]; h: number }[] = []
  let cur: Photo[] = []
  let ratio = 0
  for (const p of photos) {
    cur.push(p)
    ratio += p.w / p.h
    const h = (width - gap * (cur.length - 1)) / ratio
    if (h <= target) {
      rows.push({ items: cur, h })
      cur = []
      ratio = 0
    }
  }
  if (cur.length) rows.push({ items: cur, h: Math.min(target, (width - gap * (cur.length - 1)) / ratio) })
  return rows
}

export function drawBoard(c: HTMLCanvasElement, s: BoardSpec) {
  const pad = Math.round(s.width * 0.04)
  const inner = s.width - pad * 2
  const bg = s.dark ? '#141414' : '#f7f4ee'
  const fg = s.dark ? '#f2f2f2' : '#1b1b1b'
  const muted = s.dark ? '#9a9a9a' : '#6b6b6b'
  const titleSize = Math.round(s.width * 0.045)
  const rows = justify(s.photos, inner, s.gap, s.width * 0.32)
  const photosH = rows.reduce((a, r) => a + r.h, 0) + Math.max(0, rows.length - 1) * s.gap
  const swatch = s.colors.length ? Math.round(inner / Math.max(5, s.colors.length)) : 0
  const ctxProbe = c.getContext('2d')!
  ctxProbe.font = `${Math.round(s.width * 0.018)}px sans-serif`
  const noteLines = s.notes.flatMap((n) => wrapText(ctxProbe, `• ${n}`, inner))
  const noteH = noteLines.length * s.width * 0.026
  const H = Math.round(pad + titleSize * 1.2 + (s.subtitle ? titleSize * 0.8 : 0) + pad * 0.6 + photosH + (swatch ? pad * 0.6 + swatch * 0.75 + s.width * 0.03 : 0) + (noteH ? pad * 0.6 + noteH : 0) + pad)
  c.width = s.width
  c.height = H
  const ctx = c.getContext('2d')!
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, s.width, H)
  let y = pad
  ctx.fillStyle = fg
  ctx.textBaseline = 'top'
  ctx.font = `600 ${titleSize}px sans-serif`
  ctx.fillText(s.title, pad, y)
  y += titleSize * 1.2
  if (s.subtitle) {
    ctx.fillStyle = muted
    ctx.font = `${Math.round(titleSize * 0.5)}px sans-serif`
    ctx.fillText(s.subtitle, pad, y)
    y += titleSize * 0.8
  }
  y += pad * 0.6
  for (const r of rows) {
    let x = pad
    for (const p of r.items) {
      const w = (p.w / p.h) * r.h
      ctx.drawImage(p.bitmap, x, y, w, r.h)
      x += w + s.gap
    }
    y += r.h + s.gap
  }
  if (rows.length) y -= s.gap
  if (swatch) {
    y += pad * 0.6
    s.colors.forEach((hex, i) => {
      const x = pad + i * swatch
      ctx.fillStyle = hex
      ctx.fillRect(x, y, swatch - s.gap, swatch * 0.75)
      ctx.fillStyle = muted
      ctx.font = `${Math.round(s.width * 0.016)}px monospace`
      ctx.fillText(hex.toUpperCase(), x, y + swatch * 0.75 + s.width * 0.008)
    })
    y += swatch * 0.75 + s.width * 0.03
  }
  if (noteLines.length) {
    y += pad * 0.6
    ctx.fillStyle = fg
    ctx.font = `${Math.round(s.width * 0.018)}px sans-serif`
    for (const l of noteLines) {
      ctx.fillText(l, pad, y)
      y += s.width * 0.026
    }
  }
}

/** A few dominant colours of an image: median-cut-lite on a 48 px thumbnail, skipping near-duplicates. */
export function dominantColors(src: CanvasImageSource, w: number, h: number, n = 3): string[] {
  const c = document.createElement('canvas')
  const scale = 48 / Math.max(w, h)
  c.width = Math.max(1, Math.round(w * scale))
  c.height = Math.max(1, Math.round(h * scale))
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(src, 0, 0, c.width, c.height)
  const d = ctx.getImageData(0, 0, c.width, c.height).data
  const buckets = new Map<number, [number, number, number, number]>()
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 128) continue
    const key = ((d[i] >> 5) << 6) | ((d[i + 1] >> 5) << 3) | (d[i + 2] >> 5)
    const b = buckets.get(key) ?? [0, 0, 0, 0]
    b[0] += d[i]
    b[1] += d[i + 1]
    b[2] += d[i + 2]
    b[3]++
    buckets.set(key, b)
  }
  const sorted = [...buckets.values()].sort((a, b) => b[3] - a[3]).map(([r, g, b, k]) => [r / k, g / k, b / k])
  const out: number[][] = []
  for (const col of sorted) {
    if (out.every((o) => Math.hypot(o[0] - col[0], o[1] - col[1], o[2] - col[2]) > 60)) out.push(col)
    if (out.length >= n) break
  }
  return out.map((c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''))
}

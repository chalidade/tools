// Draws bar, horizontal bar, line, area and pie/donut charts as standalone
// SVG text (so the same drawing is shown on the page, saved as .svg and
// rasterised to .png). Also reads a pasted table or a CSV/Excel file into a
// header + rows grid, and picks out the numeric columns.

import { detectSeparator, parseCsv } from '@/lib/csv'
import { parseNumber } from '@/tools/persen/percent'

export type ChartType = 'bar' | 'hbar' | 'line' | 'area' | 'pie' | 'donut'
export interface Series {
  name: string
  values: number[]
}
export interface ChartSpec {
  type: ChartType
  title: string
  labels: string[]
  series: Series[]
  width: number
  height: number
  showValues: boolean
  theme: 'light' | 'dark'
  /** Format for value labels and axis ticks. */
  format: (n: number) => string
}

/** Distinguishable on light and dark, colour-blind aware. */
export const PALETTE = ['#2f6fdf', '#e8862a', '#1f9e74', '#d4407b', '#8a5cd6', '#c9a227', '#3aa5c9', '#7a7a7a']

export interface Table {
  header: string[]
  rows: string[][]
}

export function tableFromText(text: string): Table | null {
  const t = text.replace(/\r/g, '').trim()
  if (!t) return null
  const grid = parseCsv(t, detectSeparator(t)).filter((r) => r.some((c) => c.trim()))
  if (grid.length < 2) return null
  const width = Math.max(...grid.map((r) => r.length))
  const pad = (r: string[]) => Array.from({ length: width }, (_, i) => (r[i] ?? '').trim())
  return { header: pad(grid[0]).map((h, i) => h || `Kolom ${i + 1}`), rows: grid.slice(1).map(pad) }
}

export const toNumber = (s: string) => {
  const v = parseNumber(s.replace(/[^\d.,\-−]/g, '').replace('−', '-'))
  return Number.isFinite(v) ? v : NaN
}

/** Columns where most non-empty cells read as numbers. */
export function numericColumns(t: Table) {
  return t.header.map((_, i) => i).filter((i) => {
    const cells = t.rows.map((r) => r[i]).filter((c) => c !== '')
    return cells.length > 0 && cells.filter((c) => Number.isFinite(toNumber(c))).length / cells.length >= 0.8
  })
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** 1-2-5 ticks that cover [lo, hi]. */
export function niceTicks(lo: number, hi: number, count = 5) {
  if (lo === hi) hi = lo + 1
  const raw = (hi - lo) / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((s) => s >= raw) ?? 10 * mag
  const a = Math.floor(lo / step) * step
  const b = Math.ceil(hi / step) * step
  const out: number[] = []
  for (let v = a; v <= b + step / 2; v += step) out.push(Math.round(v / step) * step)
  return out
}

/** Short form for axis ticks: 1,2 jt / 3,5 rb style handled by the caller's format. */
export function makeSvg(c: ChartSpec): string {
  const W = c.width
  const H = c.height
  const fg = c.theme === 'dark' ? '#e7e7ea' : '#1b1b1f'
  const muted = c.theme === 'dark' ? '#9a9aa3' : '#6b6b73'
  const grid = c.theme === 'dark' ? '#2c2c33' : '#e6e6ea'
  const bg = c.theme === 'dark' ? '#111114' : '#ffffff'
  const font = `font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"`
  const parts: string[] = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" ${font}>`, `<rect width="${W}" height="${H}" fill="${bg}"/>`]
  let top = 20
  if (c.title) {
    parts.push(`<text x="${W / 2}" y="30" text-anchor="middle" font-size="18" font-weight="600" fill="${fg}">${esc(c.title)}</text>`)
    top = 50
  }
  const series = c.series.filter((s) => s.values.length)
  const legendH = series.length > 1 || c.type === 'pie' || c.type === 'donut' ? 28 : 0

  if (c.type === 'pie' || c.type === 'donut') {
    const vals = (series[0]?.values ?? []).map((v) => Math.max(0, v || 0))
    const sum = vals.reduce((a, b) => a + b, 0) || 1
    const r = Math.min(W * 0.5, H - top - 20 - legendH * Math.ceil(c.labels.length / 4)) / 2 - 10
    const cx = W / 2
    const cy = top + r + 10
    let a0 = -Math.PI / 2
    vals.forEach((v, i) => {
      const a1 = a0 + (v / sum) * Math.PI * 2
      const large = a1 - a0 > Math.PI ? 1 : 0
      const color = PALETTE[i % PALETTE.length]
      if (v / sum >= 0.9999) parts.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>`)
      else if (v > 0) parts.push(`<path d="M${cx},${cy} L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} A${r},${r} 0 ${large} 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} Z" fill="${color}" stroke="${bg}" stroke-width="2"/>`)
      if (c.showValues && v / sum > 0.04) {
        const am = (a0 + a1) / 2
        const rr = c.type === 'donut' ? r * 0.78 : r * 0.62
        parts.push(`<text x="${cx + rr * Math.cos(am)}" y="${cy + rr * Math.sin(am) + 4}" text-anchor="middle" font-size="12" font-weight="600" fill="#fff">${Math.round((v / sum) * 100)}%</text>`)
      }
      a0 = a1
    })
    if (c.type === 'donut') parts.push(`<circle cx="${cx}" cy="${cy}" r="${r * 0.55}" fill="${bg}"/>`, `<text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="16" font-weight="600" fill="${fg}">${esc(c.format(sum))}</text>`)
    // Legend under the pie, four per row.
    c.labels.forEach((l, i) => {
      const col = i % 4
      const row = Math.floor(i / 4)
      const x = 20 + col * ((W - 40) / 4)
      const y = cy + r + 26 + row * 20
      parts.push(`<rect x="${x}" y="${y - 10}" width="12" height="12" rx="2" fill="${PALETTE[i % PALETTE.length]}"/><text x="${x + 18}" y="${y}" font-size="12" fill="${fg}">${esc(l.slice(0, 22))} (${esc(c.format(vals[i] ?? 0))})</text>`)
    })
    parts.push('</svg>')
    return parts.join('')
  }

  const all = series.flatMap((s) => s.values.filter(Number.isFinite))
  const lo = Math.min(0, ...all)
  const hi = Math.max(0, ...all)
  const ticks = niceTicks(lo, hi)
  const t0 = ticks[0]
  const t1 = ticks[ticks.length - 1]
  const horiz = c.type === 'hbar'
  const labelW = horiz ? Math.min(160, 12 + Math.max(...c.labels.map((l) => l.length)) * 6.5) : 0
  const tickW = horiz ? 0 : Math.max(...ticks.map((v) => c.format(v).length)) * 7 + 12
  const L = 16 + (horiz ? labelW : tickW)
  const R = W - 20
  const T = top + 6
  const B = H - (horiz ? 30 : 46) - legendH
  const n = c.labels.length || 1
  const val = (v: number) => (horiz ? L + ((v - t0) / (t1 - t0)) * (R - L) : B - ((v - t0) / (t1 - t0)) * (B - T))
  // Grid and value axis.
  for (const v of ticks) {
    const p = val(v)
    if (horiz) parts.push(`<line x1="${p}" y1="${T}" x2="${p}" y2="${B}" stroke="${v === 0 ? muted : grid}"/><text x="${p}" y="${B + 16}" text-anchor="middle" font-size="11" fill="${muted}">${esc(c.format(v))}</text>`)
    else parts.push(`<line x1="${L}" y1="${p}" x2="${R}" y2="${p}" stroke="${v === 0 ? muted : grid}"/><text x="${L - 8}" y="${p + 4}" text-anchor="end" font-size="11" fill="${muted}">${esc(c.format(v))}</text>`)
  }
  const band = ((horiz ? B - T : R - L) / n)
  const cat = (i: number) => (horiz ? T + band * i : L + band * i)
  // Category labels, thinned when crowded.
  const every = horiz ? 1 : Math.max(1, Math.ceil((n * 60) / (R - L)))
  c.labels.forEach((l, i) => {
    if (i % every) return
    const mid = cat(i) + band / 2
    if (horiz) parts.push(`<text x="${L - 8}" y="${mid + 4}" text-anchor="end" font-size="12" fill="${fg}">${esc(l.slice(0, 24))}</text>`)
    else parts.push(`<text x="${mid}" y="${B + 18}" text-anchor="middle" font-size="12" fill="${fg}">${esc(l.slice(0, 14))}</text>`)
  })

  if (c.type === 'bar' || c.type === 'hbar') {
    const k = series.length
    const inner = band * 0.72
    const bw = inner / k
    series.forEach((s, si) => {
      s.values.forEach((v, i) => {
        if (!Number.isFinite(v)) return
        const p0 = val(0)
        const p1 = val(v)
        const off = cat(i) + (band - inner) / 2 + si * bw
        const color = PALETTE[si % PALETTE.length]
        if (horiz) parts.push(`<rect x="${Math.min(p0, p1)}" y="${off}" width="${Math.abs(p1 - p0)}" height="${Math.max(1, bw - 2)}" rx="3" fill="${color}"/>`)
        else parts.push(`<rect x="${off}" y="${Math.min(p0, p1)}" width="${Math.max(1, bw - 2)}" height="${Math.abs(p1 - p0)}" rx="3" fill="${color}"/>`)
        if (c.showValues) {
          if (horiz) parts.push(`<text x="${p1 + (v < 0 ? -4 : 4)}" y="${off + bw / 2 + 3}" text-anchor="${v < 0 ? 'end' : 'start'}" font-size="11" fill="${fg}">${esc(c.format(v))}</text>`)
          else parts.push(`<text x="${off + bw / 2 - 1}" y="${v < 0 ? p1 + 13 : p1 - 5}" text-anchor="middle" font-size="11" fill="${fg}">${esc(c.format(v))}</text>`)
        }
      })
    })
  } else {
    series.forEach((s, si) => {
      const color = PALETTE[si % PALETTE.length]
      const pts = s.values.map((v, i) => (Number.isFinite(v) ? [cat(i) + band / 2, val(v)] : null)).filter((p): p is number[] => p !== null)
      if (!pts.length) return
      const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
      if (c.type === 'area') parts.push(`<path d="${d} L${pts[pts.length - 1][0]},${val(0)} L${pts[0][0]},${val(0)} Z" fill="${color}" fill-opacity="${series.length > 1 ? 0.18 : 0.25}"/>`)
      parts.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`)
      if (pts.length <= 40) pts.forEach((p) => parts.push(`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${color}" stroke="${bg}" stroke-width="1.5"/>`))
      if (c.showValues) s.values.forEach((v, i) => Number.isFinite(v) && parts.push(`<text x="${cat(i) + band / 2}" y="${val(v) - 9}" text-anchor="middle" font-size="11" fill="${fg}">${esc(c.format(v))}</text>`))
    })
  }
  if (legendH) {
    let x = L
    const y = H - 14
    series.forEach((s, si) => {
      parts.push(`<rect x="${x}" y="${y - 10}" width="12" height="12" rx="2" fill="${PALETTE[si % PALETTE.length]}"/><text x="${x + 18}" y="${y}" font-size="12" fill="${fg}">${esc(s.name)}</text>`)
      x += 34 + s.name.length * 7
    })
  }
  parts.push('</svg>')
  return parts.join('')
}

/** Rasterises the SVG at 2× for a crisp PNG. */
export async function svgToPng(svg: string, w: number, h: number): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = w * 2
    canvas.height = h * 2
    canvas.getContext('2d')!.drawImage(img, 0, 0, w * 2, h * 2)
    return await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('png'))), 'image/png'))
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** 1,2 jt / 350 rb / 12,5 — short numbers for ticks and labels. */
export function shortNumber(n: number, lang: 'id' | 'en', loc: string) {
  const a = Math.abs(n)
  const f = (v: number, s: string) => `${v.toLocaleString(loc, { maximumFractionDigits: 1 })}${s}`
  if (a >= 1e12) return f(n / 1e12, lang === 'id' ? ' T' : 'T')
  if (a >= 1e9) return f(n / 1e9, lang === 'id' ? ' M' : 'B')
  if (a >= 1e6) return f(n / 1e6, lang === 'id' ? ' jt' : 'M')
  if (a >= 1e4) return f(n / 1e3, lang === 'id' ? ' rb' : 'K')
  return n.toLocaleString(loc, { maximumFractionDigits: 2 })
}

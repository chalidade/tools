// Pure logic for cap-pdf: placeholders, serial numbers, page ranges and where
// a stamp sits on the page. No DOM and no libraries — checkable with node.

export type Position = 'tl' | 'tc' | 'tr' | 'ml' | 'mc' | 'mr' | 'bl' | 'bc' | 'br'
export type Frame = 'none' | 'single' | 'double'
export type NumberMode = 'page' | 'file'

export interface Vars {
  /** Already formatted serial number, e.g. "INV-0007". */
  no: string
  date: string
  page: number
  pages: number
  file: string
}

/** {no}, {tanggal}/{date}, {halaman}/{page}, {total}, {berkas}/{file} → their values; unknown names stay as typed. */
export function fillStamp(text: string, v: Vars): string {
  return text.replace(/\{\s*([a-zA-Z]+)\s*\}/g, (m, name: string) => {
    switch (name.toLowerCase()) {
      case 'no': case 'nomor': return v.no
      case 'tanggal': case 'date': return v.date
      case 'halaman': case 'page': return String(v.page)
      case 'total': return String(v.pages)
      case 'berkas': case 'file': return v.file
      default: return m
    }
  })
}

export function formatNumber(prefix: string, n: number, digits: number): string {
  const body = String(Math.max(0, Math.trunc(n))).padStart(Math.max(1, Math.min(digits, 12)), '0')
  return prefix + body
}

/** Pages from "1, 3-5, 9" (1-based) within `total`; empty text means all; returns sorted unique indexes (0-based), or null when invalid. */
export function parseRange(text: string, total: number): number[] | null {
  const t = text.trim().toLowerCase()
  if (t === '' || t === 'semua' || t === 'all') return Array.from({ length: total }, (_, i) => i)
  const keys: Record<string, number> = { awal: 1, pertama: 1, first: 1, akhir: total, terakhir: total, last: total }
  const set = new Set<number>()
  for (const part of t.split(/[,;\s]+/).filter(Boolean)) {
    const m = /^([a-z]+|\d+)(?:-([a-z]+|\d+))?$/.exec(part)
    if (!m) return null
    const num = (s: string) => (/^\d+$/.test(s) ? Number(s) : keys[s])
    const a = num(m[1])
    const b = m[2] === undefined ? a : num(m[2])
    if (!a || !b || a > total || b > total || a > b) return null
    for (let p = a; p <= b; p++) set.add(p - 1)
  }
  return set.size ? [...set].sort((x, y) => x - y) : null
}

/** Centre of a box of `w`×`h` placed at a spot of a `pw`×`ph` page (origin bottom-left, y up), `margin` points from the edge. */
export function placeBox(pw: number, ph: number, w: number, h: number, pos: Position, margin: number): { cx: number; cy: number } {
  const col = pos[1] === 'l' ? 0 : pos[1] === 'c' ? 1 : 2
  const row = pos[0] === 't' ? 0 : pos[0] === 'm' ? 1 : 2
  const cx = col === 0 ? margin + w / 2 : col === 1 ? pw / 2 : pw - margin - w / 2
  const cy = row === 0 ? ph - margin - h / 2 : row === 1 ? ph / 2 : margin + h / 2
  return { cx, cy }
}

export interface TextLayout {
  /** One entry per line: text, font size in points. */
  lines: { text: string; size: number }[]
  width: number
  height: number
}

/**
 * Sizes a stamp's text: the first line is `size` points, the others 45% of it.
 * `measure(text, size)` gives the width in points. The box adds padding, and
 * shrinks everything to fit `maxW` when the text would be wider than that.
 */
export function layoutStamp(lines: string[], size: number, measure: (t: string, s: number) => number, maxW: number, framed: boolean): TextLayout {
  const clean = lines.map((l) => l.trim()).filter(Boolean)
  if (!clean.length) return { lines: [], width: 0, height: 0 }
  const pad = framed ? size * 0.45 : 0
  const build = (s: number) => clean.map((text, i) => ({ text, size: i === 0 ? s : s * 0.45 }))
  let s = size
  let l = build(s)
  const widthOf = (x: typeof l) => Math.max(...x.map((r) => measure(r.text, r.size))) + pad * 2
  const w0 = widthOf(l)
  if (w0 > maxW) {
    s = size * ((maxW - pad * 2) / (w0 - pad * 2))
    l = build(Math.max(s, 4))
  }
  const gap = (s * 0.18)
  const height = l.reduce((h, r) => h + r.size, 0) + gap * (l.length - 1) + pad * 2
  return { lines: l, width: widthOf(l), height }
}

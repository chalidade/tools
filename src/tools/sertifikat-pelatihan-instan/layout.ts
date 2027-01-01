// One certificate as drawing operations in millimetres on A4 landscape
// (297 × 210), shared by the SVG preview and the jsPDF writer so both show
// the same thing.

export type Theme = 'klasik' | 'modern' | 'minimal'
export interface Cert { org: string; title: string; given: string; name: string; role: string; body: string; number: string; place: string; date: string; s1t: string; s1n: string; s2t: string; s2n: string; color: string; theme: Theme; logo: string }
export type Op =
  | { k: 'rect'; x: number; y: number; w: number; h: number; stroke?: string; fill?: string; lw?: number }
  | { k: 'line'; x1: number; y1: number; x2: number; y2: number; color: string; lw: number }
  | { k: 'text'; x: number; y: number; s: string; size: number; bold?: boolean; italic?: boolean; color: string; align: 'left' | 'center' | 'right'; serif: boolean; spacing?: number }
  | { k: 'img'; x: number; y: number; w: number; h: number; src: string }

export const PT = 0.3528 // mm per point

/** Measure text width in mm for a given font; supplied by each renderer. */
export type Measure = (s: string, size: number, bold: boolean, serif: boolean) => number

function wrap(text: string, maxW: number, size: number, serif: boolean, m: Measure): string[] {
  const out: string[] = []
  for (const para of text.split('\n')) {
    let line = ''
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const tryL = line ? `${line} ${w}` : w
      if (m(tryL, size, false, serif) > maxW && line) { out.push(line); line = w } else line = tryL
    }
    out.push(line)
  }
  return out
}

export function layout(c: Cert, m: Measure): Op[] {
  const W = 297, H = 210, cx = W / 2
  const serif = c.theme === 'klasik'
  const ink = '#1f2937', soft = '#4b5563'
  const ops: Op[] = [{ k: 'rect', x: 0, y: 0, w: W, h: H, fill: '#ffffff' }]
  if (c.theme === 'klasik') {
    ops.push({ k: 'rect', x: 8, y: 8, w: W - 16, h: H - 16, stroke: c.color, lw: 1.6 }, { k: 'rect', x: 11.5, y: 11.5, w: W - 23, h: H - 23, stroke: c.color, lw: 0.4 })
    for (const [x, y] of [[11.5, 11.5], [W - 11.5, 11.5], [11.5, H - 11.5], [W - 11.5, H - 11.5]]) ops.push({ k: 'rect', x: x - 3, y: y - 3, w: 6, h: 6, fill: c.color })
  } else if (c.theme === 'modern') {
    ops.push({ k: 'rect', x: 0, y: 0, w: W, h: 14, fill: c.color }, { k: 'rect', x: 0, y: H - 14, w: W, h: 14, fill: c.color }, { k: 'rect', x: 0, y: 14, w: 6, h: H - 28, fill: c.color + '33' })
  } else ops.push({ k: 'rect', x: 14, y: 14, w: W - 28, h: H - 28, stroke: c.color, lw: 0.5 })
  let y = 24
  if (c.logo) { ops.push({ k: 'img', x: cx - 10, y: y - 2, w: 20, h: 20, src: c.logo }); y += 22 }
  if (c.org) { ops.push({ k: 'text', x: cx, y: y + 4, s: c.org.toUpperCase(), size: 11, bold: true, color: soft, align: 'center', serif, spacing: 0.6 }); y += 10 }
  ops.push({ k: 'text', x: cx, y: y + 14, s: c.title.toUpperCase(), size: 34, bold: true, color: c.color, align: 'center', serif, spacing: 2 })
  y += 20
  if (c.number) { ops.push({ k: 'text', x: cx, y: y + 2, s: c.number, size: 10, color: soft, align: 'center', serif }); y += 6 }
  ops.push({ k: 'text', x: cx, y: y + 10, s: c.given, size: 13, italic: true, color: soft, align: 'center', serif })
  // Shrink long names to fit 230 mm.
  let ns = 30
  while (ns > 16 && m(c.name, ns, true, serif) > 230) ns -= 1
  ops.push({ k: 'text', x: cx, y: y + 26, s: c.name, size: ns, bold: true, color: ink, align: 'center', serif })
  const nw = Math.min(240, Math.max(120, m(c.name, ns, true, serif) + 20))
  ops.push({ k: 'line', x1: cx - nw / 2, y1: y + 29.5, x2: cx + nw / 2, y2: y + 29.5, color: c.color, lw: 0.5 })
  y += 29.5
  if (c.role) { ops.push({ k: 'text', x: cx, y: y + 8, s: c.role, size: 13, bold: true, color: ink, align: 'center', serif }); y += 8 }
  const lines = wrap(c.body, 215, 12, serif, m).slice(0, 4)
  lines.forEach((l, i) => ops.push({ k: 'text', x: cx, y: y + 8 + i * 6, s: l, size: 12, color: ink, align: 'center', serif }))
  // Signatures at the bottom.
  const sy = c.theme === 'modern' ? 146 : 148
  const cols = [c.s1n || c.s1t ? 1 : 0, c.s2n || c.s2t ? 1 : 0]
  const xs = cols[0] && cols[1] ? [cx - 70, cx + 70] : [cx, cx]
  const place = [c.place, c.date].filter(Boolean).join(', ')
  if (place) ops.push({ k: 'text', x: cols[1] ? xs[1] : xs[0], y: sy - 6, s: place, size: 11, color: ink, align: 'center', serif })
  const sig = (x: number, title: string, name: string) => {
    ops.push({ k: 'text', x, y: sy, s: title, size: 11, color: ink, align: 'center', serif })
    ops.push({ k: 'line', x1: x - 32, y1: sy + 22, x2: x + 32, y2: sy + 22, color: ink, lw: 0.3 })
    ops.push({ k: 'text', x, y: sy + 27, s: name, size: 11, bold: true, color: ink, align: 'center', serif })
  }
  if (cols[0]) sig(xs[0], c.s1t, c.s1n)
  if (cols[1]) sig(xs[1], c.s2t, c.s2n)
  return ops
}

// Evacuation plan drawing: rooms as rectangles on a metre grid, markers
// (exits, assembly point, extinguishers, first aid, alarm, "you are here")
// and routes as arrowed polylines → one SVG used for the screen, the
// poster and the PNG.

export interface Room { id: string; name: string; x: number; y: number; w: number; h: number }
export type MarkKind = 'exit' | 'assembly' | 'apar' | 'p3k' | 'alarm' | 'here'
export interface Mark { id: string; kind: MarkKind; x: number; y: number }
export interface Route { id: string; pts: [number, number][] }
export interface Evac { title: string; width: number; height: number; rooms: Room[] ; marks: Mark[]; routes: Route[] }

export const MARKS: Record<MarkKind, { color: string; label: [string, string]; glyph: string }> = {
  exit: { color: '#0a8a3a', label: ['Pintu darurat', 'Emergency exit'], glyph: 'EXIT' },
  assembly: { color: '#0a8a3a', label: ['Titik kumpul', 'Assembly point'], glyph: 'TK' },
  apar: { color: '#d32f2f', label: ['APAR', 'Extinguisher'], glyph: 'APAR' },
  p3k: { color: '#0a8a3a', label: ['Kotak P3K', 'First aid'], glyph: '+' },
  alarm: { color: '#d32f2f', label: ['Alarm kebakaran', 'Fire alarm'], glyph: '!' },
  here: { color: '#1565c0', label: ['Anda di sini', 'You are here'], glyph: '●' },
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

export function evacSvg(p: Evac, px: number, labels: Record<MarkKind, string>, legendTitle: string, poster = false) {
  const pad = 1
  const legendH = poster ? 2.2 : 0
  const W = (p.width + pad * 2) * px
  const H = (p.height + pad * 2 + legendH) * px + (poster ? px * 1.4 : 0)
  const off = poster ? px * 1.4 : 0
  const X = (m: number) => (m + pad) * px
  const Y = (m: number) => (m + pad) * px + off
  const o: string[] = [`<rect width="100%" height="100%" fill="#fff"/>`]
  if (poster) {
    o.push(`<rect x="0" y="0" width="${W}" height="${px * 1.2}" fill="#0a8a3a"/>`)
    o.push(`<text x="${W / 2}" y="${px * 0.82}" font-size="${px * 0.55}" font-weight="800" text-anchor="middle" fill="#fff">${esc(p.title)}</text>`)
  }
  for (let x = 0; x <= p.width; x++) o.push(`<line x1="${X(x)}" y1="${Y(0)}" x2="${X(x)}" y2="${Y(p.height)}" stroke="#f0f0f0"/>`)
  for (let y = 0; y <= p.height; y++) o.push(`<line x1="${X(0)}" y1="${Y(y)}" x2="${X(p.width)}" y2="${Y(y)}" stroke="#f0f0f0"/>`)
  for (const r of p.rooms) {
    o.push(`<rect x="${X(r.x)}" y="${Y(r.y)}" width="${r.w * px}" height="${r.h * px}" fill="#fafafa" stroke="#222" stroke-width="${Math.max(2, px * 0.08)}"/>`)
    o.push(`<text x="${X(r.x + r.w / 2)}" y="${Y(r.y) + px * 0.6}" font-size="${Math.max(10, Math.min(px * 0.38, (r.w * px) / Math.max(4, r.name.length * 0.62)))}" font-weight="600" text-anchor="middle" fill="#333">${esc(r.name)}</text>`)
  }
  for (const rt of p.routes) {
    if (rt.pts.length < 2) { if (rt.pts[0]) o.push(`<circle cx="${X(rt.pts[0][0])}" cy="${Y(rt.pts[0][1])}" r="${px * 0.12}" fill="#0a8a3a"/>`); continue }
    const d = rt.pts.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x)} ${Y(y)}`).join(' ')
    o.push(`<path d="${d}" fill="none" stroke="#0a8a3a" stroke-width="${px * 0.16}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${px * 0.45} ${px * 0.25}"/>`)
    const [ax, ay] = rt.pts[rt.pts.length - 2], [bx, by] = rt.pts[rt.pts.length - 1]
    const ang = Math.atan2(by - ay, bx - ax), s = px * 0.5
    const tip = [X(bx), Y(by)]
    const l = [tip[0] - s * Math.cos(ang - 0.45), tip[1] - s * Math.sin(ang - 0.45)], r = [tip[0] - s * Math.cos(ang + 0.45), tip[1] - s * Math.sin(ang + 0.45)]
    o.push(`<polygon points="${tip.join(',')} ${l.join(',')} ${r.join(',')}" fill="#0a8a3a"/>`)
  }
  const mark = (m: Mark | { kind: MarkKind }, cx: number, cy: number, size: number) => {
    const k = MARKS[m.kind]
    if (m.kind === 'here') return `<circle cx="${cx}" cy="${cy}" r="${size * 0.5}" fill="${k.color}" stroke="#fff" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${size * 0.2}" fill="#fff"/>`
    if (m.kind === 'assembly') return `<circle cx="${cx}" cy="${cy}" r="${size * 0.6}" fill="${k.color}"/><text x="${cx}" y="${cy + size * 0.18}" font-size="${size * 0.5}" font-weight="800" text-anchor="middle" fill="#fff">${k.glyph}</text>`
    const w = k.glyph.length > 2 ? size * 1.5 : size
    return `<rect x="${cx - w / 2}" y="${cy - size / 2}" width="${w}" height="${size}" rx="${size * 0.15}" fill="${k.color}"/><text x="${cx}" y="${cy + size * (k.glyph.length > 2 ? 0.14 : 0.2)}" font-size="${size * (k.glyph.length > 2 ? 0.38 : 0.6)}" font-weight="800" text-anchor="middle" fill="#fff">${k.glyph}</text>`
  }
  for (const m of p.marks) o.push(mark(m, X(m.x), Y(m.y), px * 0.7))
  if (poster) {
    const ly = Y(p.height) + px * 0.9
    o.push(`<text x="${X(0)}" y="${ly}" font-size="${px * 0.32}" font-weight="700" fill="#111">${esc(legendTitle)}</text>`)
    const kinds = Object.keys(MARKS) as MarkKind[]
    const colW = (p.width * px) / 3
    kinds.forEach((k, i) => {
      const cx = X(0) + (i % 3) * colW + px * 0.5, cy = ly + px * 0.6 + Math.floor(i / 3) * px * 0.75
      o.push(mark({ kind: k }, cx, cy, px * 0.5))
      o.push(`<text x="${cx + px * 0.65}" y="${cy + px * 0.12}" font-size="${px * 0.3}" fill="#111">${esc(labels[k])}</text>`)
    })
  }
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Helvetica, Arial, sans-serif">${o.join('')}</svg>`, W, H }
}

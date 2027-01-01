// Sociogram maths: who chose whom (positive picks and optional rejections)
// → choices received, mutual pairs, the choice index, stars, isolates and
// rejected students, groups joined by mutual choices; and an SVG drawing
// with the most chosen students in the middle rings.

export interface Pupil { id: string; name: string; picks: string[]; rejects: string[] }

export interface Analysis {
  got: Map<string, number>
  rej: Map<string, number>
  mutual: [string, string][]
  index: Map<string, number>
  stars: string[]
  isolates: string[]
  rejected: string[]
  groups: string[][]
}

export function analyse(ps: Pupil[]): Analysis {
  const ids = new Set(ps.map((p) => p.id))
  const got = new Map(ps.map((p) => [p.id, 0]))
  const rej = new Map(ps.map((p) => [p.id, 0]))
  for (const p of ps) {
    for (const q of new Set(p.picks)) if (ids.has(q) && q !== p.id) got.set(q, got.get(q)! + 1)
    for (const q of new Set(p.rejects)) if (ids.has(q) && q !== p.id) rej.set(q, rej.get(q)! + 1)
  }
  const byId = new Map(ps.map((p) => [p.id, p]))
  const mutual: [string, string][] = []
  for (const p of ps) for (const q of new Set(p.picks)) if (p.id < q && byId.get(q)?.picks.includes(p.id)) mutual.push([p.id, q])
  const n = Math.max(1, ps.length - 1)
  const index = new Map(ps.map((p) => [p.id, got.get(p.id)! / n]))
  const counts = ps.map((p) => got.get(p.id)!)
  const mean = counts.reduce((a, b) => a + b, 0) / Math.max(1, counts.length)
  const sd = Math.sqrt(counts.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, counts.length))
  const max = Math.max(0, ...counts)
  const high = ps.filter((p) => got.get(p.id)! > 0 && got.get(p.id)! >= mean + sd).map((p) => p.id)
  const stars = high.length ? high : ps.filter((p) => max > 0 && got.get(p.id) === max).map((p) => p.id)
  const isolates = ps.filter((p) => got.get(p.id) === 0).map((p) => p.id)
  const rejected = ps.filter((p) => rej.get(p.id)! >= 2 && rej.get(p.id)! > got.get(p.id)!).map((p) => p.id)
  // Groups: connected parts of the mutual-choice graph with 3 or more members.
  const adj = new Map<string, string[]>()
  for (const [a, b] of mutual) { adj.set(a, [...(adj.get(a) ?? []), b]); adj.set(b, [...(adj.get(b) ?? []), a]) }
  const seen = new Set<string>()
  const groups: string[][] = []
  for (const p of ps) {
    if (seen.has(p.id) || !adj.has(p.id)) continue
    const stack = [p.id], g: string[] = []
    seen.add(p.id)
    while (stack.length) { const x = stack.pop()!; g.push(x); for (const y of adj.get(x) ?? []) if (!seen.has(y)) { seen.add(y); stack.push(y) } }
    if (g.length >= 3) groups.push(g)
  }
  return { got, rej, mutual, index, stars, isolates, rejected, groups }
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

export function sociogramSvg(ps: Pupil[], a: Analysis, opts: { rejects: boolean; size: number }): string {
  const S = opts.size, c = S / 2
  const levels = [...new Set(ps.map((p) => a.got.get(p.id)!))].sort((x, y) => y - x)
  const ringOf = (p: Pupil) => { const k = levels.indexOf(a.got.get(p.id)!); return levels.length <= 1 ? 1 : k / (levels.length - 1) }
  // Rings from the centre outwards; at most 4 bands so the drawing stays readable.
  const band = (p: Pupil) => Math.round(ringOf(p) * 3)
  const pos = new Map<string, { x: number; y: number }>()
  for (let b = 0; b <= 3; b++) {
    const members = ps.filter((p) => band(p) === b)
    const r = members.length === 1 && b === 0 ? 0 : (S * 0.12) + b * (S * 0.115)
    members.forEach((p, i) => { const ang = (i / members.length) * 2 * Math.PI - Math.PI / 2 + b * 0.4; pos.set(p.id, { x: c + r * Math.cos(ang), y: c + r * Math.sin(ang) }) })
  }
  const rad = (p: Pupil) => 9 + Math.min(10, a.got.get(p.id)! * 2)
  const mutualSet = new Set(a.mutual.map(([x, y]) => `${x}|${y}`))
  const isMutual = (x: string, y: string) => mutualSet.has(x < y ? `${x}|${y}` : `${y}|${x}`)
  const byId = new Map(ps.map((p) => [p.id, p]))
  const line = (from: string, to: string, color: string, width: number, arrow: boolean, dash = '') => {
    const p = pos.get(from), q = pos.get(to)
    if (!p || !q) return ''
    const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1
    const r1 = rad(byId.get(from)!), r2 = rad(byId.get(to)!) + (arrow ? 4 : 0)
    return `<line x1="${p.x + (dx / d) * r1}" y1="${p.y + (dy / d) * r1}" x2="${q.x - (dx / d) * r2}" y2="${q.y - (dy / d) * r2}" stroke="${color}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ''}${arrow ? ` marker-end="url(#ar-${color.slice(1)})"` : ''}/>`
  }
  const edges: string[] = []
  if (opts.rejects) for (const p of ps) for (const q of new Set(p.rejects)) if (byId.has(q)) edges.push(line(p.id, q, '#ef4444', 1.2, true, '4 3'))
  for (const p of ps) for (const q of new Set(p.picks)) if (byId.has(q) && !isMutual(p.id, q)) edges.push(line(p.id, q, '#94a3b8', 1.2, true))
  for (const [x, y] of a.mutual) edges.push(line(x, y, '#16a34a', 3, false))
  for (let b = 1; b <= 3; b++) edges.unshift(`<circle cx="${c}" cy="${c}" r="${S * 0.12 + b * S * 0.115}" fill="none" stroke="#e5e7eb" stroke-dasharray="2 4"/>`)
  const marker = (col: string) => `<marker id="ar-${col.slice(1)}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${col}"/></marker>`
  const nodes = ps.map((p) => {
    const q = pos.get(p.id)!
    const fill = a.stars.includes(p.id) ? '#facc15' : a.isolates.includes(p.id) ? '#fecaca' : a.rejected.includes(p.id) ? '#fca5a5' : '#bfdbfe'
    return `<g><circle cx="${q.x}" cy="${q.y}" r="${rad(p)}" fill="${fill}" stroke="#1f2937" stroke-width="1"/><text x="${q.x}" y="${q.y + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#111">${a.got.get(p.id)}</text><text x="${q.x}" y="${q.y + rad(p) + 12}" text-anchor="middle" font-size="11" fill="#111">${esc(p.name.split(' ')[0])}</text></g>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" font-family="system-ui,sans-serif"><rect width="${S}" height="${S}" fill="#fff"/><defs>${marker('#94a3b8')}${marker('#ef4444')}</defs>${edges.join('')}${nodes.join('')}</svg>`
}

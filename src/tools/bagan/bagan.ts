// Pure logic for Bagan Organisasi & Flowchart: parse indented text (or an
// Excel table of name / title / boss) into a tree, parse a flowchart written
// as steps, lay both out (tidy tree; layered graph with dummy nodes for long
// edges and side-routed loops) and draw the result as one SVG string. The
// layout is our own, so there is no graph library. No DOM — so it can be
// checked with plain node.

export interface Person {
  id: number
  name: string
  title: string
  children: Person[]
  /** data: URL of an optional photo. */
  photo?: string
}

const SEP = /\s+[-–—|]\s+|\t+|\s*\|\s*/

/** Splits "Budi Santoso - Direktur" into name and title. */
export function splitPerson(s: string): [string, string] {
  const i = s.search(SEP)
  if (i < 0) return [s.trim(), '']
  const m = SEP.exec(s)!
  return [s.slice(0, i).trim(), s.slice(i + m[0].length).trim()]
}

const indentOf = (line: string) => {
  const lead = /^[ \t]*/.exec(line)![0]
  return lead.replace(/\t/g, '    ').length
}

/** Indented text → forest. Each deeper indentation is a child of the nearest shallower line above. */
export function parseOrg(text: string): Person[] {
  const roots: Person[] = []
  const stack: { indent: number; node: Person }[] = []
  let id = 0
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim()) continue
    const indent = indentOf(raw)
    const [name, title] = splitPerson(raw.trim().replace(/^[-*•]\s+/, ''))
    const node: Person = { id: id++, name, title, children: [] }
    while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop()
    if (stack.length) stack[stack.length - 1].node.children.push(node)
    else roots.push(node)
    stack.push({ indent, node })
  }
  return roots
}

/** Rows of [name, title, boss] → forest. A boss that is empty or unknown makes a root; cycles are cut. */
export function orgFromRows(rows: [string, string, string][]): Person[] {
  const norm = (s: string) => s.trim().toLowerCase()
  const nodes = rows.filter((r) => r[0].trim()).map((r, i): Person => ({ id: i, name: r[0].trim(), title: r[1].trim(), children: [] }))
  const byName = new Map<string, Person>()
  nodes.forEach((n) => byName.set(norm(n.name), n))
  const parent = new Map<Person, Person>()
  rows.filter((r) => r[0].trim()).forEach((r, i) => {
    const boss = byName.get(norm(r[2]))
    if (boss && boss !== nodes[i]) parent.set(nodes[i], boss)
  })
  // Cut cycles: walk up from each node; a loop back to the start drops that last link.
  for (const n of nodes) {
    const seen = new Set<Person>([n])
    let p = parent.get(n)
    while (p) {
      if (seen.has(p)) {
        parent.delete(n)
        break
      }
      seen.add(p)
      p = parent.get(p)
    }
  }
  const roots: Person[] = []
  for (const n of nodes) {
    const p = parent.get(n)
    if (p) p.children.push(n)
    else roots.push(n)
  }
  return roots
}

export function countPeople(roots: Person[]): number {
  return roots.reduce((a, r) => a + 1 + countPeople(r.children), 0)
}

// ── Scene: what both layouts produce and the SVG draws ───────────────────

export interface Box {
  x: number
  y: number
  w: number
  h: number
  shape: 'rect' | 'round' | 'pill' | 'diamond'
  lines: string[]
  sub?: string[]
  photo?: string
}
export interface Edge {
  points: [number, number][]
  label?: string
  labelAt?: [number, number]
}
export interface Scene {
  width: number
  height: number
  boxes: Box[]
  edges: Edge[]
}

const CH = 6.6 // average glyph width at 12 px
export function wrap(text: string, maxChars: number, maxLines = 4): string[] {
  const out: string[] = []
  let line = ''
  for (const word of text.split(/\s+/).filter(Boolean)) {
    let w = word
    while (w.length > maxChars) {
      if (line) {
        out.push(line)
        line = ''
      }
      out.push(w.slice(0, maxChars))
      w = w.slice(maxChars)
    }
    const trial = line ? `${line} ${w}` : w
    if (trial.length <= maxChars) line = trial
    else {
      out.push(line)
      line = w
    }
  }
  if (line) out.push(line)
  if (out.length > maxLines) {
    out.length = maxLines
    out[maxLines - 1] = out[maxLines - 1].slice(0, Math.max(1, maxChars - 1)) + '…'
  }
  return out.length ? out : ['']
}

// ── Org chart: tidy tree ────────────────────────────────────────────────

const OW = 170
const GAPX = 22
const GAPY = 46
const PAD = 24

export function layoutOrg(roots: Person[]): Scene {
  const boxes: Box[] = []
  const edges: Edge[] = []
  const hasPhoto = (p: Person) => !!p.photo
  const heightOf = (p: Person) => {
    const textW = OW - 16 - (hasPhoto(p) ? 40 : 0)
    const n = wrap(p.name, Math.floor(textW / CH), 2).length + (p.title ? wrap(p.title, Math.floor(textW / CH), 2).length : 0)
    return Math.max(hasPhoto(p) ? 52 : 0, n * 15 + 16)
  }
  const width = (p: Person): number => Math.max(OW, p.children.length ? p.children.reduce((a, c) => a + width(c), 0) + GAPX * (p.children.length - 1) : OW)

  // Level heights: the tallest box of each depth keeps the rows aligned.
  const levelH: number[] = []
  const measure = (p: Person, d: number) => {
    levelH[d] = Math.max(levelH[d] ?? 0, heightOf(p))
    p.children.forEach((c) => measure(c, d + 1))
  }
  roots.forEach((r) => measure(r, 0))
  const levelY = levelH.reduce<number[]>((a, _h, i) => [...a, i === 0 ? PAD : a[i - 1] + levelH[i - 1] + GAPY], [])

  const place = (p: Person, left: number, d: number): number => {
    const w = width(p)
    const kids = p.children.reduce((a, c) => a + width(c), 0) + GAPX * Math.max(0, p.children.length - 1)
    let x = left + (w - kids) / 2
    const centres: number[] = []
    for (const c of p.children) {
      centres.push(place(c, x, d + 1))
      x += width(c) + GAPX
    }
    // Centre over the first and last child (or the whole slot for a leaf).
    const cx = centres.length ? (centres[0] + centres[centres.length - 1]) / 2 : left + w / 2
    const textW = OW - 16 - (hasPhoto(p) ? 40 : 0)
    boxes.push({
      x: cx - OW / 2,
      y: levelY[d],
      w: OW,
      h: levelH[d],
      shape: 'round',
      lines: wrap(p.name, Math.floor(textW / CH), 2),
      sub: p.title ? wrap(p.title, Math.floor(textW / CH), 2) : undefined,
      photo: p.photo,
    })
    const midY = levelY[d] + levelH[d] + GAPY / 2
    for (const ccx of centres) edges.push({ points: [[cx, levelY[d] + levelH[d]], [cx, midY], [ccx, midY], [ccx, levelY[d + 1]]] })
    return cx
  }
  let left = PAD
  for (const r of roots) {
    place(r, left, 0)
    left += width(r) + GAPX * 2
  }
  const maxX = Math.max(PAD, ...boxes.map((b) => b.x + b.w))
  const maxY = Math.max(PAD, ...boxes.map((b) => b.y + b.h))
  return { width: maxX + PAD, height: maxY + PAD, boxes, edges }
}

// ── Flowchart ───────────────────────────────────────────────────────────

export interface FlowNode {
  id: number
  text: string
  kind: 'term' | 'proc' | 'dec'
}
export interface FlowEdge {
  from: number
  to: number
  label?: string
}
export interface Flow {
  nodes: FlowNode[]
  edges: FlowEdge[]
  /** Branch jumps ("-> label") that matched no step. */
  missing: string[]
}

const TERM = /^(mulai|selesai|start|end|akhir|finish|stop)$/i
const BRANCH = /^(ya|yes|y|tidak|no|t|n)\s*:\s*(.*)$/i
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ')

/**
 * One step per line; a line ending in "?" is a decision whose indented lines
 * "Ya: step" / "Tidak: step" lead away from it. A branch with no step goes on
 * to the next line; "Tidak: -> Other step" jumps to that step (a loop).
 */
export function parseFlow(text: string): Flow {
  const nodes: FlowNode[] = []
  const edges: FlowEdge[] = []
  const jumps: { from: number; label?: string; target: string }[] = []
  let tails: { id: number; label?: string }[] = []
  let dec: FlowNode | null = null
  const add = (t: string): FlowNode => {
    const n: FlowNode = { id: nodes.length, text: t, kind: t.endsWith('?') ? 'dec' : TERM.test(t) ? 'term' : 'proc' }
    nodes.push(n)
    return n
  }
  const decTails: { id: number; label?: string }[] = []
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim()) continue
    const t = raw.trim().replace(/^[-*•]\s+/, '')
    const branch = BRANCH.exec(t)
    if (indentOf(raw) > 0 && branch && dec) {
      const label = branch[1].charAt(0).toUpperCase() + branch[1].slice(1).toLowerCase()
      const body = branch[2].trim()
      if (!body) decTails.push({ id: dec.id, label })
      else if (body.startsWith('->')) jumps.push({ from: dec.id, label, target: body.slice(2).trim() })
      else {
        const n = add(body)
        edges.push({ from: dec.id, to: n.id, label })
        decTails.push({ id: n.id })
      }
      tails = [...decTails]
      continue
    }
    const n = add(t)
    for (const tl of tails) edges.push({ from: tl.id, to: n.id, label: tl.label })
    decTails.length = 0
    tails = n.kind === 'dec' ? [] : [{ id: n.id }]
    dec = n.kind === 'dec' ? n : null
    // A non-branch line after a decision closes it.
  }
  const missing: string[] = []
  for (const j of jumps) {
    const to = nodes.find((n) => norm(n.text) === norm(j.target))
    if (to) edges.push({ from: j.from, to: to.id, label: j.label })
    else missing.push(j.target)
  }
  return { nodes, edges, missing }
}

interface LNode {
  id: number
  layer: number
  dummy: boolean
  w: number
  h: number
  x: number
  order: number
  /** Box for real nodes. */
  box?: Box
}

const FW = 156
const LAYER_GAP = 46

export function layoutFlow(flow: Flow): Scene {
  const n = flow.nodes.length
  if (!n) return { width: 0, height: 0, boxes: [], edges: [] }
  const out: number[][] = flow.nodes.map(() => [])
  flow.edges.forEach((e, i) => out[e.from].push(i))

  // Back edges = edges into a node still on the DFS stack.
  const state = Array.from({ length: n }, () => 0)
  const back = new Set<number>()
  const post: number[] = []
  const dfs = (u: number) => {
    state[u] = 1
    for (const ei of out[u]) {
      const v = flow.edges[ei].to
      if (state[v] === 1) back.add(ei)
      else if (state[v] === 0) dfs(v)
    }
    state[u] = 2
    post.push(u)
  }
  for (let s = 0; s < n; s++) if (state[s] === 0) dfs(s)
  const layer = Array.from({ length: n }, () => 0)
  for (const u of [...post].reverse()) {
    for (const ei of out[u]) if (!back.has(ei)) layer[flow.edges[ei].to] = Math.max(layer[flow.edges[ei].to], layer[u] + 1)
  }

  const lnodes: LNode[] = flow.nodes.map((nd) => {
    const dec = nd.kind === 'dec'
    const maxChars = Math.floor(((dec ? FW * 1.05 * 0.62 : FW - 16)) / CH)
    const lines = wrap(nd.text, maxChars, 3)
    const w = dec ? FW + 24 : FW
    const h = dec ? Math.max(76, lines.length * 15 + 44) : Math.max(nd.kind === 'term' ? 40 : 46, lines.length * 15 + 20)
    return { id: nd.id, layer: layer[nd.id], dummy: false, w, h, x: 0, order: 0, box: { x: 0, y: 0, w, h, shape: dec ? 'diamond' : nd.kind === 'term' ? 'pill' : 'rect', lines } }
  })
  // Chains through dummy nodes for edges that skip layers.
  const chains: { edge: number; ids: number[] }[] = []
  flow.edges.forEach((e, ei) => {
    if (back.has(ei)) return
    const ids = [e.from]
    for (let l = layer[e.from] + 1; l < layer[e.to]; l++) {
      lnodes.push({ id: lnodes.length, layer: l, dummy: true, w: 10, h: 0, x: 0, order: 0 })
      ids.push(lnodes.length - 1)
    }
    ids.push(e.to)
    chains.push({ edge: ei, ids })
  })
  const maxLayer = Math.max(...lnodes.map((l) => l.layer))
  const layers: LNode[][] = Array.from({ length: maxLayer + 1 }, () => [])
  lnodes.forEach((l) => layers[l.layer].push(l))
  const up = new Map<number, number[]>()
  const down = new Map<number, number[]>()
  for (const c of chains)
    for (let i = 0; i + 1 < c.ids.length; i++) {
      up.set(c.ids[i + 1], [...(up.get(c.ids[i + 1]) ?? []), c.ids[i]])
      down.set(c.ids[i], [...(down.get(c.ids[i]) ?? []), c.ids[i + 1]])
    }
  layers.forEach((L) => L.forEach((l, i) => (l.order = i)))
  const bary = (l: LNode, nb: Map<number, number[]>) => {
    const ns = nb.get(l.id)
    return ns?.length ? ns.reduce((a, id) => a + lnodes[id].order, 0) / ns.length : l.order
  }
  for (let it = 0; it < 4; it++) {
    for (let k = 1; k <= maxLayer; k++) {
      layers[k].sort((a, b) => bary(a, up) - bary(b, up) || a.order - b.order)
      layers[k].forEach((l, i) => (l.order = i))
    }
    for (let k = maxLayer - 1; k >= 0; k--) {
      layers[k].sort((a, b) => bary(a, down) - bary(b, down) || a.order - b.order)
      layers[k].forEach((l, i) => (l.order = i))
    }
  }

  // x: start evenly spread, then pull each node toward its neighbours, resolving overlaps.
  const GAP = 34
  const settle = (L: LNode[]) => {
    L.sort((a, b) => a.x - b.x || a.order - b.order)
    for (let i = 1; i < L.length; i++) {
      const min = L[i - 1].x + (L[i - 1].w + L[i].w) / 2 + GAP
      if (L[i].x < min) L[i].x = min
    }
  }
  layers.forEach((L) => {
    L.sort((a, b) => a.order - b.order)
    L.forEach((l, i) => (l.x = i * (FW + 24 + GAP)))
  })
  const pull = (l: LNode, nb: Map<number, number[]>) => {
    const ns = nb.get(l.id)
    if (ns?.length) l.x = ns.reduce((a, id) => a + lnodes[id].x, 0) / ns.length
  }
  for (let it = 0; it < 6; it++) {
    for (let k = 1; k <= maxLayer; k++) {
      layers[k].forEach((l) => pull(l, up))
      settle(layers[k])
    }
    for (let k = maxLayer - 1; k >= 0; k--) {
      layers[k].forEach((l) => pull(l, down))
      settle(layers[k])
    }
  }
  const minX = Math.min(...lnodes.map((l) => l.x - l.w / 2))
  lnodes.forEach((l) => (l.x -= minX - PAD))

  const layerH = layers.map((L) => Math.max(0, ...L.map((l) => l.h)))
  const layerY: number[] = []
  layerH.forEach((_h, i) => (layerY[i] = i === 0 ? PAD : layerY[i - 1] + Math.max(layerH[i - 1], 8) + LAYER_GAP))
  const midY = (l: LNode) => layerY[l.layer] + layerH[l.layer] / 2
  const boxes: Box[] = []
  for (const l of lnodes) {
    if (!l.box) continue
    l.box.x = l.x - l.w / 2
    l.box.y = midY(l) - l.h / 2
    boxes[l.id] = l.box
  }

  const edges: Edge[] = []
  for (const c of chains) {
    const e = flow.edges[c.edge]
    const a = lnodes[c.ids[0]]
    const z = lnodes[c.ids[c.ids.length - 1]]
    const firstNext = lnodes[c.ids[1]]
    const pts: [number, number][] = []
    let labelAt: [number, number]
    // A decision leaves from its side corner when the next point lies to that side.
    const side = flow.nodes[e.from].kind === 'dec' && Math.abs(firstNext.x - a.x) > 12 ? Math.sign(firstNext.x - a.x) : 0
    let cx: number
    let cy: number
    if (side) {
      cx = a.x + (side * a.w) / 2
      cy = midY(a)
      pts.push([cx, cy])
      pts.push([firstNext.x, cy])
      labelAt = [cx + side * 14, cy - 8]
      cx = firstNext.x
    } else {
      cx = a.x
      cy = midY(a) + a.h / 2
      pts.push([cx, cy])
      labelAt = [cx + 14, cy + 12]
    }
    for (let i = 1; i < c.ids.length; i++) {
      const nx = lnodes[c.ids[i]]
      const topY = nx.dummy ? midY(nx) : midY(nx) - nx.h / 2
      if (Math.abs(nx.x - cx) > 0.5 && !(side && i === 1)) {
        const my = (pts[pts.length - 1][1] + topY) / 2
        pts.push([cx, my], [nx.x, my])
      }
      pts.push([nx.x, topY])
      if (nx.dummy) pts.push([nx.x, midY(nx)])
      cx = nx.x
    }
    edges.push({ points: pts, label: e.label, labelAt: e.label ? labelAt : undefined })
    void z
  }
  // Back edges go round the right side.
  let right = Math.max(...lnodes.map((l) => l.x + l.w / 2))
  flow.edges.forEach((e, ei) => {
    if (!back.has(ei)) return
    right += 18
    const a = lnodes[e.from]
    const b = lnodes[e.to]
    const sy = midY(a)
    const ty = midY(b)
    edges.push({ points: [[a.x + a.w / 2, sy], [right, sy], [right, ty], [b.x + b.w / 2, ty]], label: e.label, labelAt: e.label ? [a.x + a.w / 2 + 14, sy - 8] : undefined })
  })
  const maxY = layerY[maxLayer] + layerH[maxLayer]
  return { width: right + PAD, height: maxY + PAD, boxes: boxes.filter(Boolean), edges }
}

// ── SVG ─────────────────────────────────────────────────────────────────

export interface Palette {
  bg: string
  ink: string
  soft: string
  line: string
  fill: string
  accent: string
}
export const LIGHT: Palette = { bg: '#ffffff', ink: '#111827', soft: '#6b7280', line: '#6b7280', fill: '#f3f4f6', accent: '#3f6212' }

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const f = (n: number) => Math.round(n * 10) / 10

export function sceneSvg(s: Scene, p: Palette = LIGHT): string {
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${f(s.width)}" height="${f(s.height)}" viewBox="0 0 ${f(s.width)} ${f(s.height)}" font-family="Geist, Arial, Helvetica, sans-serif" font-size="12">`,
    `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${p.line}"/></marker></defs>`,
    `<rect width="100%" height="100%" fill="${p.bg}"/>`,
  ]
  const arrows = s.boxes.some((b) => b.shape !== 'round')
  for (const e of s.edges) {
    const d = e.points.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('')
    parts.push(`<path d="${d}" fill="none" stroke="${p.line}" stroke-width="1.4" stroke-linejoin="round"${arrows ? ' marker-end="url(#ar)"' : ''}/>`)
    if (e.label && e.labelAt) parts.push(`<text x="${f(e.labelAt[0])}" y="${f(e.labelAt[1])}" fill="${p.accent}" font-size="11" font-weight="600" text-anchor="middle">${esc(e.label)}</text>`)
  }
  s.boxes.forEach((b, i) => {
    const cx = b.x + b.w / 2
    const cy = b.y + b.h / 2
    const common = `fill="${p.fill}" stroke="${p.line}" stroke-width="1.2"`
    if (b.shape === 'diamond') parts.push(`<path d="M${f(cx)} ${f(b.y)}L${f(b.x + b.w)} ${f(cy)}L${f(cx)} ${f(b.y + b.h)}L${f(b.x)} ${f(cy)}z" ${common}/>`)
    else parts.push(`<rect x="${f(b.x)}" y="${f(b.y)}" width="${f(b.w)}" height="${f(b.h)}" rx="${b.shape === 'pill' ? f(b.h / 2) : 8}" ${common}/>`)
    let tx = cx
    let anchor = 'middle'
    if (b.photo) {
      const r = 18
      const px = b.x + 10 + r
      parts.push(`<clipPath id="ph${i}"><circle cx="${f(px)}" cy="${f(cy)}" r="${r}"/></clipPath><image href="${esc(b.photo)}" xlink:href="${esc(b.photo)}" x="${f(px - r)}" y="${f(cy - r)}" width="${r * 2}" height="${r * 2}" preserveAspectRatio="xMidYMid slice" clip-path="url(#ph${i})"/>`)
      tx = b.x + 10 + r * 2 + 8
      anchor = 'start'
    }
    const all: [string, boolean][] = [...b.lines.map((l): [string, boolean] => [l, true]), ...(b.sub ?? []).map((l): [string, boolean] => [l, false])]
    const top = cy - (all.length * 15) / 2 + 11
    all.forEach(([l, strong], k) => parts.push(`<text x="${f(tx)}" y="${f(top + k * 15)}" fill="${strong ? p.ink : p.soft}" text-anchor="${anchor}"${strong ? ' font-weight="600"' : ''}>${esc(l)}</text>`))
  })
  parts.push('</svg>')
  return parts.join('')
}

// Jigsaw outlines and sliding-puzzle moves. Pure functions, no DOM.

export interface Edges {
  /** h[r][c]: edge under cell (r,c) for r in 0..n-2, +1 = tab goes down on the upper piece. */
  h: number[][]
  /** v[r][c]: edge right of cell (r,c) for c in 0..n-2, +1 = tab goes right on the left piece. */
  v: number[][]
}

export function makeEdges(n: number, rnd: () => number = Math.random): Edges {
  const sign = () => (rnd() < 0.5 ? -1 : 1)
  return {
    h: Array.from({ length: Math.max(0, n - 1) }, () => Array.from({ length: n }, sign)),
    v: Array.from({ length: n }, () => Array.from({ length: Math.max(0, n - 1) }, sign)),
  }
}

const f = (x: number) => (Math.round(x * 100) / 100).toString()

/** One edge from (x0,y0) to (x1,y1); `sign` +1 puts the tab on the outward side (0 = straight). */
function edge(x0: number, y0: number, x1: number, y1: number, sign: number, tab: number): string {
  if (!sign) return `L${f(x1)} ${f(y1)}`
  const dx = x1 - x0
  const dy = y1 - y0
  const len = Math.hypot(dx, dy)
  const ux = dx / len
  const uy = dy / len
  const ox = uy * sign // outward normal (clockwise path in screen coordinates)
  const oy = -ux * sign
  const p = (t: number, h: number) => `${f(x0 + ux * len * t + ox * h * tab)} ${f(y0 + uy * len * t + oy * h * tab)}`
  return `L${p(0.38, 0)}C${p(0.3, 0.5)} ${p(0.34, 1)} ${p(0.5, 1)}C${p(0.66, 1)} ${p(0.7, 0.5)} ${p(0.62, 0)}L${f(x1)} ${f(y1)}`
}

/** SVG path of piece (r,c) with its top-left cell corner at (0,0); tabs reach out up to 0.22 of the smaller cell side. */
export function piecePath(r: number, c: number, n: number, sw: number, sh: number, e: Edges): string {
  const tab = Math.min(sw, sh) * 0.24
  const top = r === 0 ? 0 : -e.h[r - 1][c]
  const right = c === n - 1 ? 0 : e.v[r][c]
  const bottom = r === n - 1 ? 0 : e.h[r][c]
  const left = c === 0 ? 0 : -e.v[r][c - 1]
  return `M0 0${edge(0, 0, sw, 0, top, tab)}${edge(sw, 0, sw, sh, right, tab)}${edge(sw, sh, 0, sh, bottom, tab)}${edge(0, sh, 0, 0, left, tab)}Z`
}

/** Sliding puzzle: tiles 0..n*n-1 with n*n-1 as the gap; shuffled by legal moves so it is always solvable. */
export function slideStart(n: number, rnd: () => number = Math.random, moves = n * n * 30): number[] {
  const tiles = Array.from({ length: n * n }, (_, i) => i)
  let gap = n * n - 1
  let prev = -1
  for (let k = 0; k < moves; k++) {
    const opts = slideNeighbours(gap, n).filter((x) => x !== prev)
    const to = opts[Math.floor(rnd() * opts.length)]
    ;[tiles[gap], tiles[to]] = [tiles[to], tiles[gap]]
    prev = gap
    gap = to
  }
  return tiles
}

export function slideNeighbours(i: number, n: number): number[] {
  const r = Math.floor(i / n)
  const c = i % n
  const out: number[] = []
  if (r > 0) out.push(i - n)
  if (r < n - 1) out.push(i + n)
  if (c > 0) out.push(i - 1)
  if (c < n - 1) out.push(i + 1)
  return out
}

export const slideSolved = (tiles: number[]) => tiles.every((t, i) => t === i)

// Exact rational arithmetic for school-sized matrices, plus Gauss–Jordan
// elimination that records each row operation, a determinant by row
// reduction (and Sarrus for 3×3), the inverse, and linear systems with
// no / one / infinitely many solutions.

export class Fr {
  readonly n: number; readonly d: number
  constructor(n: number, d = 1) {
    if (d === 0) throw new Error('div0')
    const g = gcd(Math.abs(n), Math.abs(d)) || 1
    const s = d < 0 ? -1 : 1
    this.n = (s * n) / g; this.d = (s * d) / g
  }
  add(o: Fr) { return new Fr(this.n * o.d + o.n * this.d, this.d * o.d) }
  sub(o: Fr) { return new Fr(this.n * o.d - o.n * this.d, this.d * o.d) }
  mul(o: Fr) { return new Fr(this.n * o.n, this.d * o.d) }
  div(o: Fr) { return new Fr(this.n * o.d, this.d * o.n) }
  neg() { return new Fr(-this.n, this.d) }
  isZero() { return this.n === 0 }
  isOne() { return this.n === 1 && this.d === 1 }
  toString() { return this.d === 1 ? `${this.n}` : `${this.n}/${this.d}` }
  toNumber() { return this.n / this.d }
}
function gcd(a: number, b: number): number { while (b) [a, b] = [b, a % b]; return a }
const F0 = new Fr(0), F1 = new Fr(1)

export function parseFr(s: string): Fr | null {
  const x = s.trim().replace(',', '.')
  if (!x) return F0
  let m = x.match(/^(-?\d+)\s*\/\s*(-?\d+)$/)
  if (m) return +m[2] === 0 ? null : new Fr(+m[1], +m[2])
  m = x.match(/^(-?)(\d*)\.?(\d*)$/)
  if (!m || (!m[2] && !m[3])) return null
  const dec = m[3] ?? ''
  if (dec.length > 6) return null
  const den = 10 ** dec.length
  return new Fr((m[1] ? -1 : 1) * (Number(m[2] || '0') * den + Number(dec || '0')), den)
}

export type M = Fr[][]
export interface Step { op: string; m: M }
const clone = (m: M) => m.map((r) => [...r])
const sub = (i: number) => `R${i + 1}`

/** Gauss–Jordan to reduced row echelon form on the first `cols` columns. */
export function rref(input: M, cols = input[0].length): { m: M; steps: Step[]; pivots: number[]; swaps: number; scale: Fr } {
  const m = clone(input), steps: Step[] = [], pivots: number[] = []
  let r = 0, swaps = 0, scale = F1
  for (let c = 0; c < cols && r < m.length; c++) {
    let p = r
    while (p < m.length && m[p][c].isZero()) p++
    if (p === m.length) continue
    if (p !== r) { [m[p], m[r]] = [m[r], m[p]]; swaps++; steps.push({ op: `${sub(r)} ↔ ${sub(p)}`, m: clone(m) }) }
    const pv = m[r][c]
    if (!pv.isOne()) { scale = scale.mul(pv); m[r] = m[r].map((x) => x.div(pv)); steps.push({ op: `${sub(r)} → ${sub(r)} ÷ ${fmtF(pv)}`, m: clone(m) }) }
    const ops: string[] = []
    for (let i = 0; i < m.length; i++) {
      if (i === r || m[i][c].isZero()) continue
      const f = m[i][c]
      m[i] = m[i].map((x, j) => x.sub(f.mul(m[r][j])))
      ops.push(`${sub(i)} → ${sub(i)} ${f.n < 0 ? '+' : '−'} ${fmtF(f.n < 0 ? f.neg() : f)}·${sub(r)}`)
    }
    if (ops.length) steps.push({ op: ops.join(';  '), m: clone(m) })
    pivots.push(c); r++
  }
  return { m, steps, pivots, swaps, scale }
}
export const fmtF = (f: Fr) => (f.d === 1 && f.n >= 0 ? `${f.n}` : `(${f.toString()})`)

export function det(a: M) {
  const n = a.length
  const red = rref(a)
  if (red.pivots.length < n) return { value: F0, steps: red.steps, swaps: red.swaps, scale: red.scale }
  const value = red.swaps % 2 ? red.scale.neg() : red.scale
  return { value, steps: red.steps, swaps: red.swaps, scale: red.scale }
}

export function sarrus(a: M) {
  const p = (i: number, j: number) => a[i][j]
  const plus = [[0, 0, 1, 1, 2, 2], [0, 1, 1, 2, 2, 0], [0, 2, 1, 0, 2, 1]].map(([a1, b1, a2, b2, a3, b3]) => p(a1, b1).mul(p(a2, b2)).mul(p(a3, b3)))
  const minus = [[0, 2, 1, 1, 2, 0], [0, 0, 1, 2, 2, 1], [0, 1, 1, 0, 2, 2]].map(([a1, b1, a2, b2, a3, b3]) => p(a1, b1).mul(p(a2, b2)).mul(p(a3, b3)))
  return { plus, minus, value: plus.reduce((s, x) => s.add(x), F0).sub(minus.reduce((s, x) => s.add(x), F0)) }
}

export function inverse(a: M) {
  const n = a.length
  const aug = a.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? F1 : F0))])
  const red = rref(aug, n)
  if (red.pivots.length < n) return { inv: null, steps: red.steps }
  return { inv: red.m.map((r) => r.slice(n)), steps: red.steps }
}

export function solve(aug: M) {
  const vars = aug[0].length - 1
  const red = rref(aug, vars)
  const bad = red.m.some((r) => r.slice(0, vars).every((x) => x.isZero()) && !r[vars].isZero())
  if (bad) return { kind: 'none' as const, steps: red.steps, m: red.m, pivots: red.pivots }
  if (red.pivots.length < vars) return { kind: 'many' as const, steps: red.steps, m: red.m, pivots: red.pivots }
  return { kind: 'one' as const, steps: red.steps, m: red.m, pivots: red.pivots, x: red.pivots.map((_, i) => red.m[i][vars]) }
}

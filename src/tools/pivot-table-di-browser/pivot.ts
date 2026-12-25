// A pivot table: group rows by one field (and optionally across another),
// then sum, count, average, min or max a value field. Totals are computed
// from the raw values, so an average total is a true average.

import { toNumber, type Table } from '@/tools/pembuat-grafik-dari-csv/chart'

export type Agg = 'sum' | 'count' | 'avg' | 'min' | 'max'

interface Acc {
  sum: number
  n: number
  min: number
  max: number
}
const acc = (): Acc => ({ sum: 0, n: 0, min: Infinity, max: -Infinity })
const add = (a: Acc, v: number) => {
  a.n++
  if (Number.isFinite(v)) {
    a.sum += v
    a.min = Math.min(a.min, v)
    a.max = Math.max(a.max, v)
  }
}
export function read(a: Acc | undefined, agg: Agg): number {
  if (!a || !a.n) return NaN
  if (agg === 'count') return a.n
  if (agg === 'sum') return a.sum
  if (agg === 'avg') return a.sum / a.n
  if (agg === 'min') return a.min === Infinity ? NaN : a.min
  return a.max === -Infinity ? NaN : a.max
}

export interface Pivot {
  rowKeys: string[]
  colKeys: string[]
  cell: (r: string, c: string) => number
  rowTotal: (r: string) => number
  colTotal: (c: string) => number
  grand: number
}

const BLANK = '(kosong)'

export function pivot(t: Table, rowF: number, colF: number | null, valF: number | null, agg: Agg, sortBy: 'label' | 'value' = 'label'): Pivot {
  const cells = new Map<string, Acc>()
  const rows = new Map<string, Acc>()
  const cols = new Map<string, Acc>()
  const all = acc()
  for (const r of t.rows) {
    const rk = r[rowF] || BLANK
    const ck = colF === null ? '' : r[colF] || BLANK
    const v = valF === null ? 1 : toNumber(r[valF])
    if (valF !== null && agg !== 'count' && !Number.isFinite(v)) continue
    for (const [m, k] of [[cells, `${rk}\u0000${ck}`], [rows, rk], [cols, ck]] as const) {
      if (!m.has(k)) m.set(k, acc())
      add(m.get(k)!, v)
    }
    add(all, v)
  }
  const natural = (a: string, b: string) => {
    const x = toNumber(a)
    const y = toNumber(b)
    return Number.isFinite(x) && Number.isFinite(y) ? x - y : a.localeCompare(b, undefined, { numeric: true })
  }
  let rowKeys = [...rows.keys()].sort(natural)
  if (sortBy === 'value') rowKeys = rowKeys.sort((a, b) => read(rows.get(b), agg) - read(rows.get(a), agg))
  return {
    rowKeys,
    colKeys: colF === null ? [''] : [...cols.keys()].sort(natural),
    cell: (r, c) => read(cells.get(`${r}\u0000${c}`), agg),
    rowTotal: (r) => read(rows.get(r), agg),
    colTotal: (c) => read(cols.get(c), agg),
    grand: read(all, agg),
  }
}

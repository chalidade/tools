// Descriptive statistics for one sample: centre, spread, quartiles (the
// same inclusive method as Excel's QUARTILE.INC), shape (sample skewness
// and excess kurtosis as SPSS/Excel report them), the standard error and
// a t-based 95% confidence interval, and Sturges histogram bins.

import { mean, sum, tCrit, variance } from '@/lib/stats'

export function quantile(sorted: number[], p: number) {
  if (!sorted.length) return NaN
  const h = (sorted.length - 1) * p
  const lo = Math.floor(h)
  return sorted[lo] + (h - lo) * ((sorted[Math.min(lo + 1, sorted.length - 1)] ?? sorted[lo]) - sorted[lo])
}

export interface Desc {
  n: number; mean: number; median: number; modes: number[]; sd: number; sdPop: number; variance: number; min: number; max: number; range: number
  q1: number; q3: number; iqr: number; skew: number; kurt: number; se: number; ci: [number, number]; sum: number; cv: number; outliers: number[]
}

export function describe(x: number[]): Desc | null {
  const n = x.length
  if (!n) return null
  const s = [...x].sort((a, b) => a - b)
  const m = mean(x)
  const v = n > 1 ? variance(x) : 0
  const sdv = Math.sqrt(v)
  const counts = new Map<number, number>()
  for (const a of x) counts.set(a, (counts.get(a) ?? 0) + 1)
  const top = Math.max(...counts.values())
  const modes = top > 1 ? [...counts].filter(([, c]) => c === top).map(([k]) => k).sort((a, b) => a - b) : []
  const m2 = sum(x.map((a) => (a - m) ** 2)) / n
  const m3 = sum(x.map((a) => (a - m) ** 3)) / n
  const m4 = sum(x.map((a) => (a - m) ** 4)) / n
  const g1 = m2 ? m3 / m2 ** 1.5 : 0
  const skew = n > 2 ? (Math.sqrt(n * (n - 1)) / (n - 2)) * g1 : NaN
  const kurt = n > 3 && m2 ? ((n - 1) / ((n - 2) * (n - 3))) * ((n + 1) * (m4 / m2 ** 2) - 3 * (n - 1)) : NaN
  const se = n > 1 ? sdv / Math.sqrt(n) : NaN
  const tc = n > 1 ? tCrit(0.05, n - 1) : NaN
  const q1 = quantile(s, 0.25), q3 = quantile(s, 0.75)
  const iqr = q3 - q1
  return {
    n, mean: m, median: quantile(s, 0.5), modes, sd: sdv, sdPop: Math.sqrt(m2), variance: v, min: s[0], max: s[n - 1], range: s[n - 1] - s[0],
    q1, q3, iqr, skew, kurt, se, ci: [m - tc * se, m + tc * se], sum: sum(x), cv: m ? (sdv / Math.abs(m)) * 100 : NaN,
    outliers: s.filter((a) => a < q1 - 1.5 * iqr || a > q3 + 1.5 * iqr),
  }
}

export function bins(x: number[], k?: number) {
  if (!x.length) return []
  const min = Math.min(...x), max = Math.max(...x)
  const count = k ?? Math.max(1, Math.ceil(Math.log2(x.length) + 1))
  const w = (max - min) / count || 1
  const out = Array.from({ length: count }, (_, i) => ({ lo: min + i * w, hi: min + (i + 1) * w, n: 0 }))
  for (const a of x) out[Math.min(count - 1, Math.floor((a - min) / w))].n++
  return out
}

import { pearson, rCrit, sum, variance } from '@/lib/stats'

// Instrument checks as Indonesian theses report them (SPSS "Bivariate" and
// "Reliability Analysis"): r of each item with the total score against the
// r table, corrected item-total r, Cronbach's alpha and alpha if deleted.

/** Cronbach's alpha; one row per respondent, one column per item. */
export function cronbach(rows: number[][]): number {
  const k = rows[0]?.length ?? 0
  if (k < 2 || rows.length < 2) return NaN
  const itemVar = sum(Array.from({ length: k }, (_, j) => variance(rows.map((r) => r[j]))))
  const totVar = variance(rows.map(sum))
  return totVar ? (k / (k - 1)) * (1 - itemVar / totVar) : NaN
}

export interface ItemResult {
  /** Correlation with the total score. */
  r: number
  /** Correlation with the total of the other items. */
  corrected: number
  alphaIfDeleted: number
  mean: number
  /** r above the critical r. */
  valid: boolean
}

/** Every item against the two-tailed critical r at `alpha`, plus Cronbach's alpha (all items, valid items only). */
export function analyse(rows: number[][], alpha = 0.05) {
  const n = rows.length
  const k = Math.min(...rows.map((r) => r.length))
  const data = rows.map((r) => r.slice(0, k))
  const totals = data.map(sum)
  const rTable = rCrit(alpha, n)
  const items: ItemResult[] = Array.from({ length: k }, (_, j) => {
    const col = data.map((r) => r[j])
    const r = pearson(col, totals)
    const corrected = pearson(
      col,
      totals.map((t, i) => t - col[i]),
    )
    const rest = data.map((row) => row.filter((_, c) => c !== j))
    return { r, corrected, alphaIfDeleted: cronbach(rest), mean: sum(col) / n, valid: r > rTable }
  })
  return { n, k, rTable, items, alpha: cronbach(data), validAlpha: cronbach(data.map((row) => row.filter((_, j) => items[j].valid))) }
}

/** What an alpha value means, as [Indonesian, English]. */
export function alphaLabel(a: number): [string, string] {
  if (!Number.isFinite(a)) return ['—', '—']
  if (a >= 0.9) return ['sangat tinggi', 'excellent']
  if (a >= 0.8) return ['tinggi', 'good']
  if (a >= 0.7) return ['dapat diterima (reliabel)', 'acceptable (reliable)']
  if (a >= 0.6) return ['cukup / dipertanyakan', 'questionable']
  return ['rendah (tidak reliabel)', 'poor (not reliable)']
}

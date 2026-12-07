/** Kraepelin / Pauli practice: random digit columns, add neighbours, keep the last digit. */

export type Mode = 'kraepelin' | 'pauli'

export const COLUMN_LENGTH = 70

/** A column of random digits 0–9 (no digit repeats three times in a row). */
export function makeColumn(length = COLUMN_LENGTH, rng: () => number = Math.random): number[] {
  const col: number[] = []
  while (col.length < length) {
    const d = Math.floor(rng() * 10)
    const n = col.length
    if (n >= 2 && col[n - 1] === d && col[n - 2] === d) continue
    col.push(d)
  }
  return col
}

/**
 * The two digits for the `step`-th sum. Pauli goes down the column (top first),
 * Kraepelin goes up (bottom first). Returns the indexes into the column, in the
 * order the person reads them, or null when the column is used up.
 */
export function pairAt(length: number, step: number, mode: Mode): [number, number] | null {
  if (step < 0 || step >= length - 1) return null
  return mode === 'pauli' ? [step, step + 1] : [length - 1 - step, length - 2 - step]
}

export const expected = (col: number[], step: number, mode: Mode): number | null => {
  const p = pairAt(col.length, step, mode)
  return p ? (col[p[0]] + col[p[1]]) % 10 : null
}

export interface ColumnResult {
  answered: number
  wrong: number
}

export interface Analysis {
  columns: number
  /** Speed: mean answers per column. */
  speed: number
  total: number
  wrong: number
  /** Share of answers that were right, 0–100. */
  accuracy: number
  /** Steadiness: spread of the per-column counts as a share of the mean (lower = steadier). */
  variation: number
  range: number
  /** Endurance: change from the first to the last column, as a share of the mean (fitted line). */
  trend: number
  steadiness: 'steady' | 'moderate' | 'uneven'
  endurance: 'rising' | 'flat' | 'falling'
}

export function analyze(cols: ColumnResult[]): Analysis {
  const n = cols.length
  const counts = cols.map((c) => c.answered)
  const total = counts.reduce((a, b) => a + b, 0)
  const wrong = cols.reduce((a, c) => a + c.wrong, 0)
  const mean = n ? total / n : 0
  const sd = n ? Math.sqrt(counts.reduce((a, c) => a + (c - mean) ** 2, 0) / n) : 0
  const variation = mean ? sd / mean : 0
  // least-squares slope of count against column number
  let slope = 0
  if (n > 1) {
    const xm = (n - 1) / 2
    let num = 0
    let den = 0
    counts.forEach((c, i) => {
      num += (i - xm) * (c - mean)
      den += (i - xm) ** 2
    })
    slope = den ? num / den : 0
  }
  const trend = mean ? (slope * (n - 1)) / mean : 0
  return {
    columns: n,
    speed: mean,
    total,
    wrong,
    accuracy: total ? ((total - wrong) / total) * 100 : 0,
    variation,
    range: n ? Math.max(...counts) - Math.min(...counts) : 0,
    trend,
    steadiness: variation <= 0.1 ? 'steady' : variation <= 0.2 ? 'moderate' : 'uneven',
    endurance: trend > 0.08 ? 'rising' : trend < -0.08 ? 'falling' : 'flat',
  }
}

// Kraepelin / Pauli practice: random digit columns and the four aspects
// recruiters read from the result. The names follow common Indonesian usage
// (panker, tianker, janker, hanker); the numbers are practice feedback only,
// not a norm-referenced score.

export interface ColumnResult {
  /** Sums answered in this column. */
  answered: number
  wrong: number
}

export interface Summary {
  /** Mean sums per column (kecepatan / panker). */
  speed: number
  /** Total wrong answers and share of all answers (ketelitian / tianker). */
  wrong: number
  wrongRate: number
  /** Mean absolute difference between neighbouring columns (keajegan / janker); lower is steadier. */
  steadiness: number
  /** Highest minus lowest column. */
  range: number
  /** Slope of a straight line through the counts, sums per column (ketahanan / hanker); ≥ 0 means you held up. */
  trend: number
  total: number
}

/** `count` random digits 0–9. */
export function digits(count: number): number[] {
  const r = new Uint8Array(count)
  crypto.getRandomValues(r)
  return Array.from(r, (v) => v % 10)
}

export function summarize(cols: ColumnResult[]): Summary {
  const n = cols.length
  const counts = cols.map((c) => c.answered)
  const total = counts.reduce((a, b) => a + b, 0)
  const wrong = cols.reduce((a, c) => a + c.wrong, 0)
  const speed = n ? total / n : 0
  let diff = 0
  for (let i = 1; i < n; i++) diff += Math.abs(counts[i] - counts[i - 1])
  const steadiness = n > 1 ? diff / (n - 1) : 0
  // Least-squares slope.
  const mx = (n - 1) / 2
  let num = 0
  let den = 0
  counts.forEach((c, i) => {
    num += (i - mx) * (c - speed)
    den += (i - mx) ** 2
  })
  return {
    speed,
    wrong,
    wrongRate: total ? wrong / total : 0,
    steadiness,
    range: n ? Math.max(...counts) - Math.min(...counts) : 0,
    trend: den ? num / den : 0,
    total,
  }
}

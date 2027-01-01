import { chiP, mean, pearson, sd, spearman, tP2, variance } from '@/lib/stats'

export interface TResult {
  t: number
  df: number
  /** Two-tailed. */
  p: number
  /** Difference of the means. */
  diff: number
  /** Cohen's d. */
  d: number
}

/** One-sample t-test against `mu`; null with fewer than 2 values. */
export function oneSample(x: number[], mu: number): TResult | null {
  const n = x.length
  if (n < 2) return null
  const s = sd(x)
  const t = (mean(x) - mu) / (s / Math.sqrt(n))
  return { t, df: n - 1, p: tP2(t, n - 1), diff: mean(x) - mu, d: (mean(x) - mu) / s }
}

/** Paired t-test on x − y, pair by pair. */
export function paired(x: number[], y: number[]): TResult | null {
  const n = Math.min(x.length, y.length)
  if (n < 2) return null
  return oneSample(
    x.slice(0, n).map((v, i) => v - y[i]),
    0,
  )
}

/** Independent t-test, pooled and Welch, with Levene's test (mean-centred) to choose between them. */
export function independent(x: number[], y: number[]): { pooled: TResult; welch: TResult; levene: { f: number; p: number } } | null {
  const n1 = x.length
  const n2 = y.length
  if (n1 < 2 || n2 < 2) return null
  const v1 = variance(x)
  const v2 = variance(y)
  const diff = mean(x) - mean(y)
  const sp2 = ((n1 - 1) * v1 + (n2 - 1) * v2) / (n1 + n2 - 2)
  const sp = Math.sqrt(sp2)
  const tp = diff / (sp * Math.sqrt(1 / n1 + 1 / n2))
  const dfp = n1 + n2 - 2
  const se2 = v1 / n1 + v2 / n2
  const tw = diff / Math.sqrt(se2)
  const dfw = se2 ** 2 / ((v1 / n1) ** 2 / (n1 - 1) + (v2 / n2) ** 2 / (n2 - 1))
  // Levene (mean-centred, as SPSS): one-way ANOVA on |x - mean|
  const z1 = x.map((v) => Math.abs(v - mean(x)))
  const z2 = y.map((v) => Math.abs(v - mean(y)))
  const zm = mean([...z1, ...z2])
  const between = n1 * (mean(z1) - zm) ** 2 + n2 * (mean(z2) - zm) ** 2
  const within = z1.reduce((a, v) => a + (v - mean(z1)) ** 2, 0) + z2.reduce((a, v) => a + (v - mean(z2)) ** 2, 0)
  const f = within ? between / (within / dfp) : 0
  // F(1, df) p-value = two-tailed t p with t = sqrt(F)
  return {
    pooled: { t: tp, df: dfp, p: tP2(tp, dfp), diff, d: diff / sp },
    welch: { t: tw, df: dfw, p: tP2(tw, dfw), diff, d: diff / sp },
    levene: { f, p: tP2(Math.sqrt(f), dfp) },
  }
}

/** Chi-square test of independence on a table of counts; null below 2 × 2. */
export function chiSquare(table: number[][]) {
  const r = table.length
  const c = Math.max(0, ...table.map((row) => row.length))
  if (r < 2 || c < 2) return null
  const rows = table.map((row) => Array.from({ length: c }, (_, j) => row[j] || 0))
  const rs = rows.map((row) => row.reduce((a, b) => a + b, 0))
  const cs = Array.from({ length: c }, (_, j) => rows.reduce((a, row) => a + row[j], 0))
  const n = rs.reduce((a, b) => a + b, 0)
  if (!n) return null
  const expected = rows.map((_, i) => cs.map((cj) => (rs[i] * cj) / n))
  let chi = 0
  rows.forEach((row, i) =>
    row.forEach((o, j) => {
      const e = expected[i][j]
      if (e > 0) chi += (o - e) ** 2 / e
    }),
  )
  const df = (r - 1) * (c - 1)
  const small = expected.flat().filter((e) => e < 5).length
  // Yates continuity correction for 2×2
  let yates: number | null = null
  if (r === 2 && c === 2) {
    yates = 0
    rows.forEach((row, i) => row.forEach((o, j) => (yates! += Math.max(0, Math.abs(o - expected[i][j]) - 0.5) ** 2 / expected[i][j])))
  }
  return {
    chi,
    df,
    p: chiP(chi, df),
    expected,
    rs,
    cs,
    n,
    cramer: Math.sqrt(chi / (n * (Math.min(r, c) - 1))),
    smallShare: small / (r * c),
    yates: yates === null ? null : { chi: yates, p: chiP(yates, 1) },
  }
}

/** Pearson and Spearman with p-values, and the least-squares line; null below 3 pairs. */
export function correlation(x: number[], y: number[]) {
  const n = Math.min(x.length, y.length)
  if (n < 3) return null
  const a = x.slice(0, n)
  const b = y.slice(0, n)
  const test = (r: number) => {
    const t = r * Math.sqrt((n - 2) / Math.max(1e-300, 1 - r * r))
    return { r, t, p: Math.abs(r) >= 1 ? 0 : tP2(t, n - 2) }
  }
  // least squares line y = a + bx
  const r = pearson(a, b)
  const slope = (r * sd(b)) / sd(a)
  return { n, pearson: test(r), spearman: test(spearman(a, b)), slope, intercept: mean(b) - slope * mean(a), r2: r * r }
}

/** Rough interpretation of |r| (Sugiyono's bands, common in Indonesian theses), as [Indonesian, English]. */
export function strength(r: number): [string, string] {
  const a = Math.abs(r)
  if (a < 0.2) return ['sangat lemah', 'very weak']
  if (a < 0.4) return ['lemah', 'weak']
  if (a < 0.6) return ['sedang', 'moderate']
  if (a < 0.8) return ['kuat', 'strong']
  return ['sangat kuat', 'very strong']
}

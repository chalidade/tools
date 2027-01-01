import { chiCrit, zInv } from '@/lib/stats'

// Sample size formulas used in Indonesian theses.
//  Slovin:          n = N / (1 + N e²)
//  Krejcie–Morgan:  n = χ² N P(1−P) / (d² (N−1) + χ² P(1−P)), χ² for df 1 at the confidence level
//  Cochran:         n₀ = z² p(1−p) / e², finite population: n = n₀ / (1 + (n₀ − 1)/N)
//  (Cochran without N is also what many texts call Lemeshow.)

/** Slovin: n = N / (1 + N e²). `e` is a fraction (0.05); results are not rounded. */
export function slovin(N: number, e: number): number {
  return N > 0 && e > 0 ? N / (1 + N * e * e) : NaN
}

/** Krejcie–Morgan at confidence `conf` (0.95) and margin of error `d`. */
export function krejcie(N: number, conf: number, d = 0.05, P = 0.5): number {
  const chi = chiCrit(1 - conf, 1)
  return N > 0 ? (chi * N * P * (1 - P)) / (d * d * (N - 1) + chi * P * (1 - P)) : NaN
}

/** Cochran (Lemeshow without `N`): `n0` before and `n` after the finite population correction. */
export function cochran(conf: number, e: number, p = 0.5, N?: number) {
  const z = zInv(1 - (1 - conf) / 2)
  const n0 = (z * z * p * (1 - p)) / (e * e)
  return { n0, n: N && N > 0 ? n0 / (1 + (n0 - 1) / N) : n0, z }
}

/** Sample size for estimating a mean: n = (z σ / e)², finite-corrected. */
export function forMean(conf: number, sigma: number, e: number, N?: number): number {
  const z = zInv(1 - (1 - conf) / 2)
  const n0 = ((z * sigma) / e) ** 2
  return N && N > 0 ? n0 / (1 + (n0 - 1) / N) : n0
}

/** Proportional stratified allocation, rounded so the parts add up to n. */
export function allocate(n: number, sizes: number[]): number[] {
  const total = sizes.reduce((a, b) => a + b, 0)
  if (!total) return sizes.map(() => 0)
  const raw = sizes.map((s) => (s / total) * n)
  const out = raw.map(Math.floor)
  let left = n - out.reduce((a, b) => a + b, 0)
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0])
  for (const [, i] of order) {
    if (left <= 0) break
    out[i]++
    left--
  }
  return out
}

// Small statistics kit for the research tools: descriptive stats, Pearson /
// Spearman, and the t, chi-square and normal distributions (p-values and
// critical values) computed with the usual continued-fraction / series
// approximations (Numerical Recipes style, double precision is plenty).

export const sum = (x: number[]) => x.reduce((a, b) => a + b, 0)
export const mean = (x: number[]) => (x.length ? sum(x) / x.length : NaN)
export function variance(x: number[]) {
  const m = mean(x)
  return x.length > 1 ? sum(x.map((v) => (v - m) ** 2)) / (x.length - 1) : NaN
}
export const sd = (x: number[]) => Math.sqrt(variance(x))

export function pearson(x: number[], y: number[]) {
  const n = Math.min(x.length, y.length)
  const mx = mean(x.slice(0, n))
  const my = mean(y.slice(0, n))
  let sxy = 0
  let sxx = 0
  let syy = 0
  for (let i = 0; i < n; i++) {
    const a = x[i] - mx
    const b = y[i] - my
    sxy += a * b
    sxx += a * a
    syy += b * b
  }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : NaN
}

/** Ranks from 1, ties get the average rank. */
export function ranks(x: number[]) {
  const idx = x.map((v, i) => [v, i] as const).sort((a, b) => a[0] - b[0])
  const r: number[] = Array.from({ length: x.length }, () => 0)
  for (let i = 0; i < idx.length; ) {
    let j = i
    while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++
    for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1
    i = j + 1
  }
  return r
}
export const spearman = (x: number[], y: number[]) => pearson(ranks(x), ranks(y))

// ------------------------------------------------------------ special functions

export function lgamma(z: number): number {
  const g = [76.18009172947146, -86.50532032941678, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953]
  let x = z
  let y = z
  let tmp = x + 5.5
  tmp -= (x + 0.5) * Math.log(tmp)
  let ser = 1.00000000019
  for (const c of g) ser += c / ++y
  return -tmp + Math.log((2.5066282746310007 * ser) / x)
}

function betacf(a: number, b: number, x: number) {
  const EPS = 3e-16
  const FPMIN = 1e-300
  let c = 1
  let d = 1 - ((a + b) * x) / (a + 1)
  if (Math.abs(d) < FPMIN) d = FPMIN
  d = 1 / d
  let h = d
  for (let m = 1; m <= 300; m++) {
    const m2 = 2 * m
    let aa = (m * (b - m) * x) / ((a - 1 + m2) * (a + m2))
    d = 1 + aa * d
    if (Math.abs(d) < FPMIN) d = FPMIN
    c = 1 + aa / c
    if (Math.abs(c) < FPMIN) c = FPMIN
    d = 1 / d
    h *= d * c
    aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + 1 + m2))
    d = 1 + aa * d
    if (Math.abs(d) < FPMIN) d = FPMIN
    c = 1 + aa / c
    if (Math.abs(c) < FPMIN) c = FPMIN
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < EPS) break
  }
  return h
}

/** Regularized incomplete beta I_x(a, b). */
export function ibeta(x: number, a: number, b: number) {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x))
  return x < (a + 1) / (a + b + 2) ? (bt * betacf(a, b, x)) / a : 1 - (bt * betacf(b, a, 1 - x)) / b
}

/** Regularized upper incomplete gamma Q(a, x). */
export function gammaQ(a: number, x: number) {
  if (x <= 0) return 1
  if (x < a + 1) {
    let ap = a
    let del = 1 / a
    let s = del
    for (let n = 0; n < 500; n++) {
      del *= x / ++ap
      s += del
      if (Math.abs(del) < Math.abs(s) * 1e-16) break
    }
    return 1 - s * Math.exp(-x + a * Math.log(x) - lgamma(a))
  }
  let b = x + 1 - a
  let c = 1e300
  let d = 1 / b
  let h = d
  for (let i = 1; i < 500; i++) {
    const an = -i * (i - a)
    b += 2
    d = an * d + b
    if (Math.abs(d) < 1e-300) d = 1e-300
    c = b + an / c
    if (Math.abs(c) < 1e-300) c = 1e-300
    d = 1 / d
    const del = d * c
    h *= del
    if (Math.abs(del - 1) < 1e-16) break
  }
  return Math.exp(-x + a * Math.log(x) - lgamma(a)) * h
}

// ------------------------------------------------------------ distributions

/** Two-tailed p-value of a t statistic. */
export const tP2 = (t: number, df: number) => ibeta(df / (df + t * t), df / 2, 0.5)
/** Upper-tail p-value of a chi-square statistic. */
export const chiP = (x: number, df: number) => gammaQ(df / 2, x / 2)
/** Two-tailed critical t for significance level alpha. */
export function tCrit(alpha: number, df: number) {
  let lo = 0
  let hi = 1000
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2
    if (tP2(mid, df) > alpha) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}
/** Critical Pearson r (two-tailed) for n pairs — the "r tabel". */
export function rCrit(alpha: number, n: number) {
  const df = n - 2
  if (df < 1) return NaN
  const t = tCrit(alpha, df)
  return t / Math.sqrt(df + t * t)
}
/** Critical chi-square (upper tail). */
export function chiCrit(alpha: number, df: number) {
  let lo = 0
  let hi = 10000
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2
    if (chiP(mid, df) > alpha) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}
/** Standard normal quantile (Acklam's approximation, ~1e-9). */
export function zInv(p: number) {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239]
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572]
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783]
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416]
  const q = Math.min(p, 1 - p)
  let x: number
  if (q < 0.02425) {
    const r = Math.sqrt(-2 * Math.log(q))
    x = (((((c[0] * r + c[1]) * r + c[2]) * r + c[3]) * r + c[4]) * r + c[5]) / ((((d[0] * r + d[1]) * r + d[2]) * r + d[3]) * r + 1)
  } else {
    const r = q - 0.5
    const s = r * r
    x = ((((((a[0] * s + a[1]) * s + a[2]) * s + a[3]) * s + a[4]) * s + a[5]) * r) / (((((b[0] * s + b[1]) * s + b[2]) * s + b[3]) * s + b[4]) * s + 1)
  }
  return p > 0.5 ? -x : x
}

/** Numbers from pasted text (spaces, tabs, newlines, semicolons; comma decimals ok). */
export function parseNumbers(s: string): number[] {
  return s
    .split(/[\s;]+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => Number(/^-?\d+,\d+$/.test(t) ? t.replace(',', '.') : t))
    .filter((v) => Number.isFinite(v))
}

/** A grid of numbers from pasted Excel cells (rows × columns; cells with spaces stay whole); a non-numeric first row is taken as the header. */
export function parseGrid(s: string): { head: string[] | null; rows: number[][] } {
  const lines = s.split(/\r?\n/).filter((l) => l.trim())
  const cells = lines.map((l) => l.split(l.includes('\t') ? /\t/ : /;|,(?!\d)|\s+/).map((c) => c.trim()).filter((c) => c !== ''))
  const isNum = (c: string) => Number.isFinite(Number(c.replace(',', '.')))
  let head: string[] | null = null
  if (cells.length && cells[0].some((c) => !isNum(c))) head = cells.shift()!
  return { head, rows: cells.map((r) => r.map((c) => Number(c.replace(',', '.')))) }
}

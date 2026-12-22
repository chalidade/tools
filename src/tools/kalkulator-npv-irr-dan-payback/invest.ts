// Investment appraisal on yearly (or monthly) cash flows; flows[0] is the
// initial outlay at time 0 (usually negative).

export const npv = (rate: number, flows: number[]) => flows.reduce((a, c, i) => a + c / (1 + rate) ** i, 0)

/** IRR by bisection between −99% and 1000%; NaN when the NPV does not change sign. */
export function irr(flows: number[]) {
  let lo = -0.99
  let hi = 10
  let flo = npv(lo, flows)
  const fhi = npv(hi, flows)
  if (!Number.isFinite(flo) || flo * fhi > 0) return NaN
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2
    const f = npv(mid, flows)
    if (Math.abs(f) < 1e-7) return mid
    if (f * flo < 0) hi = mid
    else {
      lo = mid
      flo = f
    }
  }
  return (lo + hi) / 2
}

/** Periods until the running total turns non-negative, interpolated; NaN if never. */
export function payback(flows: number[], rate = 0) {
  let cum = 0
  for (let i = 0; i < flows.length; i++) {
    const v = flows[i] / (1 + rate) ** i
    if (cum < 0 && cum + v >= 0) return i - 1 + -cum / v
    cum += v
    if (i === 0 && cum >= 0) return 0
  }
  return NaN
}

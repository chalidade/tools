// Simply supported beam (pin at 0, roller at L) under point loads and
// partial uniform loads, solved numerically on a fine grid: reactions,
// shear V(x), moment M(x) (sagging positive), and deflection from
// EI·y'' = −M with y(0) = y(L) = 0 (downward positive). Units: kN, m, kN·m.

export interface PointLoad { p: number; a: number }
export interface Udl { w: number; a: number; b: number }

export function solve(L: number, points: PointLoad[], udls: Udl[], EI: number, n = 800) {
  const pts = points.filter((q) => q.a >= 0 && q.a <= L && q.p)
  const uds = udls.map((u) => ({ w: u.w, a: Math.max(0, Math.min(u.a, u.b)), b: Math.min(L, Math.max(u.a, u.b)) })).filter((u) => u.w && u.b > u.a)
  // Reactions: sum of moments about A.
  let total = 0, momA = 0
  for (const q of pts) { total += q.p; momA += q.p * q.a }
  for (const u of uds) { const f = u.w * (u.b - u.a); total += f; momA += f * ((u.a + u.b) / 2) }
  const RB = L > 0 ? momA / L : 0
  const RA = total - RB
  const xs = Array.from({ length: n + 1 }, (_, i) => (L * i) / n)
  const V = xs.map((x) => {
    let v = RA
    for (const q of pts) if (q.a < x || (q.a === x && x === L)) v -= q.p
    for (const u of uds) v -= u.w * Math.max(0, Math.min(x, u.b) - u.a)
    return v
  })
  const M = xs.map((x) => {
    let m = RA * x
    for (const q of pts) if (q.a < x) m -= q.p * (x - q.a)
    for (const u of uds) {
      const len = Math.max(0, Math.min(x, u.b) - u.a)
      m -= u.w * len * (x - u.a - len / 2)
    }
    return m
  })
  // Deflection by trapezoid double integration.
  const h = L / n
  const th = [0]
  for (let i = 1; i <= n; i++) th.push(th[i - 1] + ((-(M[i - 1] + M[i]) / 2) * h) / EI)
  const y0 = [0]
  for (let i = 1; i <= n; i++) y0.push(y0[i - 1] + ((th[i - 1] + th[i]) / 2) * h)
  const c = L > 0 ? -y0[n] / L : 0
  const y = y0.map((v, i) => v + c * xs[i])
  const iM = M.reduce((bi, v, i) => (Math.abs(v) > Math.abs(M[bi]) ? i : bi), 0)
  const iY = y.reduce((bi, v, i) => (Math.abs(v) > Math.abs(y[bi]) ? i : bi), 0)
  return { RA, RB, xs, V, M, y, Mmax: M[iM], xM: xs[iM], Vmax: Math.max(...V.map(Math.abs)), ymax: y[iY], xY: xs[iY] }
}

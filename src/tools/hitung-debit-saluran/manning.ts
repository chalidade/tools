// Open-channel flow by Manning: V = (1/n)·R^(2/3)·S^(1/2), Q = A·V, for
// rectangular, trapezoidal, triangular and circular (partly full) sections.

export type Shape = 'persegi' | 'trapesium' | 'segitiga' | 'lingkaran'

export function geometry(shape: Shape, y: number, b: number, z: number, D: number) {
  if (shape === 'lingkaran') {
    const yy = Math.min(Math.max(y, 0), D)
    const th = 2 * Math.acos(1 - (2 * yy) / D)
    const A = ((th - Math.sin(th)) * D * D) / 8
    const P = (th * D) / 2
    const T = D * Math.sin(th / 2)
    return { A, P, T }
  }
  const bb = shape === 'segitiga' ? 0 : b
  const zz = shape === 'persegi' ? 0 : z
  return { A: (bb + zz * y) * y, P: bb + 2 * y * Math.sqrt(1 + zz * zz), T: bb + 2 * zz * y }
}

export function flow(shape: Shape, y: number, b: number, z: number, D: number, n: number, S: number) {
  const g = geometry(shape, y, b, z, D)
  const R = g.P > 0 ? g.A / g.P : 0
  const V = n > 0 && S > 0 ? (Math.pow(R, 2 / 3) * Math.sqrt(S)) / n : 0
  const Q = g.A * V
  const Fr = g.T > 0 && g.A > 0 ? V / Math.sqrt((9.81 * g.A) / g.T) : 0
  return { ...g, R, V, Q, Fr }
}

/** Normal depth that carries Q (bisection; circular sections up to the depth of max flow ≈ 0.938 D). */
export function depthFor(Q: number, shape: Shape, b: number, z: number, D: number, n: number, S: number) {
  if (!(Q > 0)) return null
  let lo = 0
  let hi = shape === 'lingkaran' ? 0.938 * D : 50
  if (flow(shape, hi, b, z, D, n, S).Q < Q) return null
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2
    if (flow(shape, mid, b, z, D, n, S).Q < Q) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

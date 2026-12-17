// Ohm's law and power. DC (and resistive AC): any two of V, I, R, P give the
// other two. AC: P = V·I·cos φ for one phase, √3·V_LL·I·cos φ for three
// phases; S (VA) and Q (VAR) follow.

export type Q = 'V' | 'I' | 'R' | 'P'

export function solveDc(known: Partial<Record<Q, number>>): Record<Q, number> | null {
  const k = Object.entries(known).filter(([, v]) => v !== undefined && Number.isFinite(v) && v > 0) as [Q, number][]
  if (k.length < 2) return null
  const m = Object.fromEntries(k.slice(0, 2)) as Partial<Record<Q, number>>
  let { V, I, R, P } = m
  if (V && I) {
    R = V / I
    P = V * I
  } else if (V && R) {
    I = V / R
    P = (V * V) / R
  } else if (V && P) {
    I = P / V
    R = (V * V) / P
  } else if (I && R) {
    V = I * R
    P = I * I * R
  } else if (I && P) {
    V = P / I
    R = P / (I * I)
  } else if (R && P) {
    V = Math.sqrt(P * R)
    I = Math.sqrt(P / R)
  }
  return V && I && R && P ? { V, I, R, P } : null
}

export type Phase = 1 | 3

/** AC: from voltage, cos φ and either current or real power. */
export function solveAc(phase: Phase, V: number, pf: number, by: 'I' | 'P', value: number) {
  const k = phase === 3 ? Math.sqrt(3) : 1
  if (!(V > 0 && pf > 0 && pf <= 1 && value > 0)) return null
  const I = by === 'I' ? value : value / (k * V * pf)
  const P = by === 'P' ? value : k * V * I * pf
  const S = k * V * I
  const Qr = Math.sqrt(Math.max(0, S * S - P * P))
  return { I, P, S, Q: Qr }
}

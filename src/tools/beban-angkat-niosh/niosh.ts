// Revised NIOSH lifting equation (Waters et al., 1993; NIOSH 94-110):
// RWL = LC · HM · VM · DM · AM · FM · CM with LC = 23 kg, distances in cm.

/** Frequency multiplier table: lifts/min → [≤1 h, ≤2 h, ≤8 h] × [V < 75, V ≥ 75]. */
const FM: [number, [number, number], [number, number], [number, number]][] = [
  [0.2, [1, 1], [0.95, 0.95], [0.85, 0.85]],
  [0.5, [0.97, 0.97], [0.92, 0.92], [0.81, 0.81]],
  [1, [0.94, 0.94], [0.88, 0.88], [0.75, 0.75]],
  [2, [0.91, 0.91], [0.84, 0.84], [0.65, 0.65]],
  [3, [0.88, 0.88], [0.79, 0.79], [0.55, 0.55]],
  [4, [0.84, 0.84], [0.72, 0.72], [0.45, 0.45]],
  [5, [0.8, 0.8], [0.6, 0.6], [0.35, 0.35]],
  [6, [0.75, 0.75], [0.5, 0.5], [0.27, 0.27]],
  [7, [0.7, 0.7], [0.42, 0.42], [0.22, 0.22]],
  [8, [0.6, 0.6], [0.35, 0.35], [0.18, 0.18]],
  [9, [0.52, 0.52], [0.3, 0.3], [0, 0.15]],
  [10, [0.45, 0.45], [0.26, 0.26], [0, 0.13]],
  [11, [0.41, 0.41], [0, 0.23], [0, 0]],
  [12, [0.37, 0.37], [0, 0.21], [0, 0]],
  [13, [0, 0.34], [0, 0], [0, 0]],
  [14, [0, 0.31], [0, 0], [0, 0]],
  [15, [0, 0.28], [0, 0], [0, 0]],
]
export type Duration = 1 | 2 | 8
export type Coupling = 'good' | 'fair' | 'poor'

export function fm(freq: number, dur: Duration, v: number) {
  if (freq > 15) return 0
  const row = FM.find((r) => freq <= r[0]) ?? FM[FM.length - 1]
  const col = row[dur === 1 ? 1 : dur === 2 ? 2 : 3]
  return col[v < 75 ? 0 : 1]
}
export function cm(c: Coupling, v: number) {
  return c === 'good' ? 1 : c === 'poor' ? 0.9 : v < 75 ? 0.95 : 1
}

export interface Point { h: number; v: number; a: number }
export interface Task { origin: Point; dest: Point; freq: number; dur: Duration; coupling: Coupling; load: number }

export function multipliers(p: Point, d: number, t: Task) {
  const hm = p.h <= 25 ? 1 : p.h > 63 ? 0 : 25 / p.h
  const vm = p.v > 175 || p.v < 0 ? 0 : 1 - 0.003 * Math.abs(p.v - 75)
  const dm = d <= 25 ? 1 : d > 175 ? 0 : 0.82 + 4.5 / d
  const am = p.a > 135 ? 0 : 1 - 0.0032 * p.a
  const f = fm(t.freq, t.dur, t.origin.v)
  const c = cm(t.coupling, p.v)
  const rwl = 23 * hm * vm * dm * am * f * c
  return { hm, vm, dm, am, fm: f, cm: c, rwl, li: rwl > 0 ? t.load / rwl : Infinity }
}

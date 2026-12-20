// Posyandu register: children under five, one weight per month, and the
// monthly growth status used on the KMS / buku KIA and in SKDN reports:
//   N  naik         — gain this month ≥ the minimum gain (KBM) for the age
//   T  tidak naik   — weighed last month and this month, gain below KBM
//   O  —            — weighed this month but not last month
//   B  baru         — first weighing (new to the register)
// KBM (kenaikan berat badan minimal) per age in months, as printed in the
// SKDN guidance; from 12 months on it is 200 g.

import { locale } from '@/lib/i18n'

export interface Child {
  id: string
  name: string
  sex: 'L' | 'P'
  birth: string // yyyy-mm-dd
  parent: string
  kms: boolean
}

export interface PosyanduData {
  name: string
  children: Child[]
  /** child id → 'yyyy-mm' → weight in kg */
  w: Record<string, Record<string, number>>
}

export const blank = (): PosyanduData => ({ name: '', children: [], w: {} })

export type Status = 'N' | 'T' | 'O' | 'B' | '-'

const KBM = [800, 800, 900, 800, 600, 500, 400, 400, 300, 300, 300, 200]
export const kbm = (ageMonths: number) => (ageMonths >= 12 ? 200 : KBM[Math.max(0, ageMonths)])

export const thisMonth = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function shiftMonth(month: string, by: number) {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(y, m - 1 + by, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

/** Whole months of age on the 15th of `month` (negative = not born yet). */
export function ageMonths(birth: string, month: string) {
  const [by, bm, bd] = birth.split('-').map(Number)
  const [y, m] = month.split('-').map(Number)
  let a = (y - by) * 12 + (m - bm)
  if (bd > 15) a -= 1
  return a
}

/** Counted as a balita this month: born by then and under 60 months. */
export const isBalita = (c: Child, month: string) => {
  const a = ageMonths(c.birth, month)
  return a >= 0 && a < 60
}

export function status(d: PosyanduData, c: Child, month: string): Status {
  const w = d.w[c.id] ?? {}
  const now = w[month]
  if (!now) return '-'
  const earlier = Object.keys(w).filter((k) => k < month && w[k])
  if (!earlier.length) return 'B'
  const prev = w[shiftMonth(month, -1)]
  if (!prev) return 'O'
  const gain = Math.round((now - prev) * 1000)
  return gain >= kbm(ageMonths(c.birth, month)) ? 'N' : 'T'
}

/** Two "tidak naik" months in a row: refer to the health worker. */
export const twoT = (d: PosyanduData, c: Child, month: string) => status(d, c, month) === 'T' && status(d, c, shiftMonth(month, -1)) === 'T'

export interface Skdn {
  S: number
  K: number
  D: number
  N: number
  T: number
  O: number
  B: number
  twoT: number
}

export function skdn(d: PosyanduData, month: string): Skdn {
  const r: Skdn = { S: 0, K: 0, D: 0, N: 0, T: 0, O: 0, B: 0, twoT: 0 }
  for (const c of d.children) {
    if (!isBalita(c, month)) continue
    r.S++
    if (c.kms) r.K++
    const s = status(d, c, month)
    if (s === '-') continue
    r.D++
    r[s]++
    if (twoT(d, c, month)) r.twoT++
  }
  return r
}

export const pct = (a: number, b: number) => (b ? (a / b) * 100 : 0)

export const monthLabel = (m: string) => new Date(`${m}-15T12:00:00`).toLocaleDateString(locale(), { month: 'long', year: 'numeric' })

import { PRESSURES, T_MIN } from './data'

export const ATM = 1.01325 // bar
export const PSI_PER_BAR = 14.5038

export type Unit = 'psig' | 'barg' | 'kpa'

/** bar absolute → the unit, gauge units relative to sea-level atmosphere. */
export const fromAbs = (bar: number, u: Unit) => (u === 'psig' ? (bar - ATM) * PSI_PER_BAR : u === 'barg' ? bar - ATM : bar * 100)
export const toAbs = (v: number, u: Unit) => (u === 'psig' ? v / PSI_PER_BAR + ATM : u === 'barg' ? v + ATM : v / 100)

/** Saturation pressure (bar abs) at t °C by linear interpolation; side 0 = bubble (liquid), 1 = dew (vapour). */
export function pressureAt(gas: string, t: number, side: 0 | 1): number | null {
  const rows = PRESSURES[gas]
  const x = t - T_MIN
  if (!rows || x < 0 || x > rows.length - 1) return null
  const i = Math.min(rows.length - 2, Math.floor(x))
  const f = x - i
  return rows[i][side] * (1 - f) + rows[i + 1][side] * f
}

/** Saturation temperature (°C) at p bar abs; null outside the table. */
export function tempAt(gas: string, p: number, side: 0 | 1): number | null {
  const rows = PRESSURES[gas]
  if (!rows || p < rows[0][side] || p > rows[rows.length - 1][side]) return null
  for (let i = 0; i < rows.length - 1; i++) {
    const a = rows[i][side]
    const b = rows[i + 1][side]
    if (p >= a && p <= b) return T_MIN + i + (b === a ? 0 : (p - a) / (b - a))
  }
  return null
}

export const GASES: { key: string; note: [string, string] }[] = [
  { key: 'R32', note: ['AC split inverter baru', 'Newer inverter split ACs'] },
  { key: 'R410A', note: ['AC inverter, VRF', 'Inverter ACs, VRF'] },
  { key: 'R22', note: ['AC lama (sudah dihapus bertahap)', 'Older ACs (being phased out)'] },
  { key: 'R134a', note: ['Kulkas lama, AC mobil', 'Older fridges, car AC'] },
  { key: 'R290', note: ['Hidrokarbon (propana), AC & showcase', 'Hydrocarbon (propane)'] },
  { key: 'R600a', note: ['Kulkas baru (isobutana)', 'Newer fridges (isobutane)'] },
  { key: 'R404A', note: ['Freezer & cold storage', 'Freezers & cold rooms'] },
  { key: 'R407C', note: ['Pengganti R22 di chiller', 'R22 replacement in chillers'] },
]

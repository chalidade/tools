// Depreciation schedules. Tax groups follow Indonesian income tax rules
// (UU PPh art. 11): useful life and the straight-line / declining-balance
// rates per group; under declining balance the remaining book value is
// written off in the last year. The first year counts the months from the
// month of acquisition.

export type Method = 'garis-lurus' | 'saldo-menurun' | 'ddb'

export const GROUPS: { id: string; label: [string, string]; years: number; sl: number; db: number | null }[] = [
  { id: 'k1', label: ['Kelompok 1 (4 th): komputer, laptop, mebel, alat kecil', 'Group 1 (4 yrs): computers, furniture, small tools'], years: 4, sl: 25, db: 50 },
  { id: 'k2', label: ['Kelompok 2 (8 th): mobil, motor, mesin ringan', 'Group 2 (8 yrs): cars, motorbikes, light machinery'], years: 8, sl: 12.5, db: 25 },
  { id: 'k3', label: ['Kelompok 3 (16 th): mesin industri, alat berat', 'Group 3 (16 yrs): industrial machinery'], years: 16, sl: 6.25, db: 12.5 },
  { id: 'k4', label: ['Kelompok 4 (20 th): alat berat konstruksi, kapal', 'Group 4 (20 yrs): heavy construction, ships'], years: 20, sl: 5, db: 10 },
  { id: 'bp', label: ['Bangunan permanen (20 th)', 'Permanent building (20 yrs)'], years: 20, sl: 5, db: null },
  { id: 'bn', label: ['Bangunan tidak permanen (10 th)', 'Non-permanent building (10 yrs)'], years: 10, sl: 10, db: null },
]

export interface Row {
  year: number
  months: number
  start: number
  dep: number
  end: number
}

/**
 * @param cost acquisition cost
 * @param salvage residual value (straight line only; tax rules use 0)
 * @param years useful life
 * @param method garis-lurus, saldo-menurun (rate given) or ddb (2 ÷ life)
 * @param rate yearly rate in % for saldo-menurun
 * @param startMonth 1–12, month the asset was acquired in the first year
 */
export function schedule(cost: number, salvage: number, years: number, method: Method, rate: number, startMonth = 1, firstYear = new Date().getFullYear()): Row[] {
  const rows: Row[] = []
  if (cost <= 0 || years <= 0) return rows
  let book = cost
  const r = method === 'ddb' ? 2 / years : rate / 100
  const firstMonths = 13 - Math.min(12, Math.max(1, startMonth))
  const totalMonths = years * 12
  let used = 0
  for (let i = 0; used < totalMonths && i < 200; i++) {
    const months = i === 0 ? firstMonths : Math.min(12, totalMonths - used)
    const last = used + months >= totalMonths
    let dep: number
    if (method === 'garis-lurus') dep = ((cost - salvage) * months) / totalMonths
    else dep = last ? book - (method === 'ddb' ? salvage : 0) : book * r * (months / 12)
    if (method === 'ddb' && book - dep < salvage) dep = Math.max(0, book - salvage)
    rows.push({ year: firstYear + i, months, start: book, dep, end: book - dep })
    book -= dep
    used += months
  }
  return rows
}

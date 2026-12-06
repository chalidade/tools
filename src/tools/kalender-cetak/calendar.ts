// Calendar data for the print tool: month grids, national holidays and
// optional Hijri day numbers and Javanese pasaran. Pure functions, no DOM.

import { holidayMap, SUPPORTED_YEARS } from '../date-calculator/dates'
import { toHijri } from '../hijriah/hijri'
import { PASARAN, jdn } from '../weton/weton'

export { SUPPORTED_YEARS }

export interface Cell {
  /** Day of month. */
  day: number
  iso: string
  /** 0 = Sunday … 6 = Saturday. */
  weekday: number
  holiday?: string
  cuti: boolean
  hijri?: number
  pasaran?: string
}

export interface Extras {
  hijri: boolean
  pasaran: boolean
}

const pad = (n: number) => String(n).padStart(2, '0')
export const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate()

/** Holidays of one year: date → name, and which of them are cuti bersama. */
export function yearHolidays(year: number) {
  const all = holidayMap(true)
  const national = holidayMap(false)
  const out = new Map<string, { name: string; cuti: boolean }>()
  for (const [iso, name] of all) if (iso.startsWith(`${year}-`)) out.set(iso, { name, cuti: !national.has(iso) })
  return out
}

/** The cells of month m (1–12) of a year, one per day. */
export function monthCells(year: number, m: number, extras: Extras, hol = yearHolidays(year)): Cell[] {
  const n = daysInMonth(year, m)
  const cells: Cell[] = []
  for (let day = 1; day <= n; day++) {
    const iso = `${year}-${pad(m)}-${pad(day)}`
    const d = new Date(Date.UTC(year, m - 1, day))
    const h = hol.get(iso)
    cells.push({
      day,
      iso,
      weekday: d.getUTCDay(),
      holiday: h?.name,
      cuti: !!h?.cuti,
      hijri: extras.hijri ? toHijri(d).day : undefined,
      pasaran: extras.pasaran ? PASARAN[((jdn(year, m, day) % 5) + 5) % 5] : undefined,
    })
  }
  return cells
}

/** Rows of 7 (Sunday- or Monday-first) with null padding, for drawing a month grid. */
export function monthGrid(cells: Cell[], mondayFirst: boolean): (Cell | null)[][] {
  const lead = mondayFirst ? (cells[0].weekday + 6) % 7 : cells[0].weekday
  const flat: (Cell | null)[] = [...Array(lead).fill(null), ...cells]
  while (flat.length % 7) flat.push(null)
  const rows: (Cell | null)[][] = []
  for (let i = 0; i < flat.length; i += 7) rows.push(flat.slice(i, i + 7))
  return rows
}

/** A day is shown red when it is a Sunday or a holiday (cuti bersama is a lighter red in print). */
export const isRed = (c: Cell) => c.weekday === 0 || !!c.holiday

export const MONTHS: [string, string][] = [
  ['Januari', 'January'],
  ['Februari', 'February'],
  ['Maret', 'March'],
  ['April', 'April'],
  ['Mei', 'May'],
  ['Juni', 'June'],
  ['Juli', 'July'],
  ['Agustus', 'August'],
  ['September', 'September'],
  ['Oktober', 'October'],
  ['November', 'November'],
  ['Desember', 'December'],
]
export const WEEKDAYS: [string, string][] = [
  ['Min', 'Sun'],
  ['Sen', 'Mon'],
  ['Sel', 'Tue'],
  ['Rab', 'Wed'],
  ['Kam', 'Thu'],
  ['Jum', 'Fri'],
  ['Sab', 'Sat'],
]

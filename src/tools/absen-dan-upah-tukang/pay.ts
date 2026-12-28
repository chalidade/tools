// Attendance to pay, without the UI: days and overtime hours into gross and
// net pay for one worker, and the dates of a pay period.

/** 0 absent, 0.5 half day, 1 full day. */
export type Mark = 0 | 0.5 | 1

export interface PayInput {
  /** One mark per day. */
  marks: Mark[]
  /** Overtime hours per day. */
  overtime: number[]
  dayRate: number
  /** Pay per overtime hour. */
  overtimeRate: number
  /** Cash already taken in advance (kasbon). */
  advance: number
}

export interface Pay {
  days: number
  overtimeHours: number
  gross: number
  net: number
}

export function pay({ marks, overtime, dayRate, overtimeRate, advance }: PayInput): Pay {
  const days = marks.reduce<number>((a, m) => a + m, 0)
  const overtimeHours = overtime.reduce((a, h) => a + h, 0)
  const gross = days * dayRate + overtimeHours * overtimeRate
  return { days, overtimeHours, gross, net: gross - advance }
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** "2026-12-21" plus a number of days, as local calendar dates. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00`)
  d.setDate(d.getDate() + days)
  return iso(d)
}

/** The Monday of the week `date` falls in. */
export function mondayOf(date: Date): string {
  return addDays(iso(date), -((date.getDay() + 6) % 7))
}

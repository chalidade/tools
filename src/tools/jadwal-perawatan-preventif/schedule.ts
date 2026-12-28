// Preventive maintenance intervals in days, weeks or calendar months.

export type Unit = 'day' | 'week' | 'month'

/** A local date as YYYY-MM-DD. */
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** The next due date after `last` (YYYY-MM-DD), or null. Months keep the day, cut to the month's length. */
export function nextDue(last: string, every: number, unit: Unit): Date | null {
  const d = new Date(`${last}T00:00:00`)
  if (Number.isNaN(d.getTime()) || !(every > 0)) return null
  if (unit === 'day') d.setDate(d.getDate() + every)
  else if (unit === 'week') d.setDate(d.getDate() + every * 7)
  else {
    const day = d.getDate()
    d.setDate(1)
    d.setMonth(d.getMonth() + every)
    d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()))
  }
  return d
}

/** Does a repeating task fall due in the month that starts at `month`? */
export function dueInMonth(last: string, every: number, unit: Unit, month: Date): boolean {
  const end = new Date(month.getFullYear(), month.getMonth() + 1, 0)
  let d = nextDue(last, every, unit)
  for (let n = 0; d && d <= end && n < 5000; n++) {
    if (d >= month) return true
    d = nextDue(iso(d), every, unit)
  }
  return false
}

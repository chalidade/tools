// Pure logic for Jadwal Shift Karyawan: build a month's roster that covers
// each shift's daily need, keeps weekly days off and rest between shifts,
// honours requested days off and shares hours evenly (greedy pass + local
// balancing), and list rule violations for a roster that was edited by hand.
// No DOM, no libraries — so it can be checked with plain node.

export interface Shift {
  id: string
  name: string
  /** Short code shown in the grid, e.g. "P". */
  code: string
  /** "HH:MM" */
  start: string
  end: string
  /** Staff needed per weekday, Monday first. */
  need: number[]
}

export interface Rules {
  /** Days off every full Monday–Sunday week. */
  offPerWeek: number
  /** Minimum rest between the end of one shift and the start of the next day's, in hours. */
  restHours: number
}

export interface Employee {
  id: string
  name: string
  /** Requested days off, YYYY-MM-DD. */
  off: string[]
}

/** grid[employee index][day index] = shift id, or '' for a day off. */
export type Grid = string[][]

const mins = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

/** Length of a shift in minutes (an end at or before the start means past midnight). */
export function shiftMinutes(s: Pick<Shift, 'start' | 'end'>): number {
  const d = mins(s.end) - mins(s.start)
  return d > 0 ? d : d + 1440
}
export const shiftHours = (s: Pick<Shift, 'start' | 'end'>) => shiftMinutes(s) / 60

/** Rest in minutes between a shift on one day and `next` the following day. */
export function restBetween(a: Shift, next: Shift): number {
  return 1440 + mins(next.start) - (mins(a.start) + shiftMinutes(a))
}

/** Days of a month as ISO dates, and each one's weekday (0 = Monday … 6 = Sunday). */
export function monthDays(year: number, month: number): { iso: string; dow: number; day: number }[] {
  const n = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(year, month - 1, i + 1))
    return { iso: d.toISOString().slice(0, 10), dow: (d.getUTCDay() + 6) % 7, day: i + 1 }
  })
}

/** Index of the Monday–Sunday week each day belongs to. */
function weekIndex(days: { dow: number }[]): number[] {
  let w = 0
  return days.map((d, i) => {
    if (i > 0 && d.dow === 0) w++
    return w
  })
}

export type Violation =
  | { kind: 'short'; day: number; shift: string; missing: number }
  | { kind: 'rest'; emp: number; day: number }
  | { kind: 'weeklyOff'; emp: number; day: number; off: number }
  | { kind: 'requestOff'; emp: number; day: number }

export function violations(grid: Grid, emps: Employee[], shifts: Shift[], rules: Rules, days: { iso: string; dow: number }[]): Violation[] {
  const out: Violation[] = []
  const byId = new Map(shifts.map((s) => [s.id, s]))
  const wk = weekIndex(days)
  days.forEach((d, di) => {
    for (const s of shifts) {
      const have = grid.filter((row) => row[di] === s.id).length
      if (have < (s.need[d.dow] ?? 0)) out.push({ kind: 'short', day: di, shift: s.id, missing: s.need[d.dow] - have })
    }
  })
  emps.forEach((e, ei) => {
    const row = grid[ei]
    row.forEach((sid, di) => {
      if (!sid) return
      if (e.off.includes(days[di].iso)) out.push({ kind: 'requestOff', emp: ei, day: di })
      const next = row[di + 1]
      if (next && byId.has(sid) && byId.has(next) && restBetween(byId.get(sid)!, byId.get(next)!) < rules.restHours * 60) out.push({ kind: 'rest', emp: ei, day: di + 1 })
    })
    // Only a complete Monday–Sunday week is held to the days-off rule.
    for (let w = 0; w <= wk[wk.length - 1]; w++) {
      const idx = days.map((_, i) => i).filter((i) => wk[i] === w)
      if (idx.length < 7) continue
      const off = idx.filter((i) => !row[i]).length
      if (off < rules.offPerWeek) out.push({ kind: 'weeklyOff', emp: ei, day: idx[0], off })
    }
  })
  return out
}

/** Hours worked and days off per employee. */
export function totals(grid: Grid, shifts: Shift[]) {
  const byId = new Map(shifts.map((s) => [s.id, s]))
  return grid.map((row) => ({
    hours: row.reduce((a, sid) => a + (sid && byId.get(sid) ? shiftHours(byId.get(sid)!) : 0), 0),
    work: row.filter(Boolean).length,
    off: row.filter((x) => !x).length,
  }))
}

/**
 * Fills the month day by day, slot by slot (longest-need shifts first): the
 * eligible person with the fewest hours so far gets it. Eligible = not asked
 * off, not already on that day, enough rest after yesterday's shift and
 * before tomorrow's, and still under the week's work-day cap. A balancing
 * pass then moves shifts from the busiest to the idlest person where the
 * rules still hold.
 */
export function generate(emps: Employee[], shifts: Shift[], rules: Rules, days: { iso: string; dow: number }[]): Grid {
  const n = emps.length
  const grid: Grid = emps.map(() => days.map(() => ''))
  if (!n || !shifts.length) return grid
  const byId = new Map(shifts.map((s) => [s.id, s]))
  const wk = weekIndex(days)
  const cap = Math.max(0, 7 - rules.offPerWeek)
  const hours = Array.from({ length: n }, () => 0)
  const weekWork = emps.map(() => new Map<number, number>())
  const restOk = (a: Shift, b: Shift) => restBetween(a, b) >= rules.restHours * 60

  const canTake = (ei: number, di: number, s: Shift) => {
    if (grid[ei][di]) return false
    if (emps[ei].off.includes(days[di].iso)) return false
    if ((weekWork[ei].get(wk[di]) ?? 0) >= cap) return false
    const prev = di > 0 ? grid[ei][di - 1] : ''
    if (prev && byId.has(prev) && !restOk(byId.get(prev)!, s)) return false
    const next = grid[ei][di + 1]
    if (next && byId.has(next) && !restOk(s, byId.get(next)!)) return false
    return true
  }
  const put = (ei: number, di: number, s: Shift) => {
    grid[ei][di] = s.id
    hours[ei] += shiftHours(s)
    weekWork[ei].set(wk[di], (weekWork[ei].get(wk[di]) ?? 0) + 1)
  }

  days.forEach((d, di) => {
    // Shifts that rest rules constrain most (latest start) first, so they get the pick of people.
    const order = [...shifts].sort((a, b) => mins(b.start) - mins(a.start))
    for (const s of order) {
      for (let k = 0; k < (s.need[d.dow] ?? 0); k++) {
        let best = -1
        for (let j = 0; j < n; j++) {
          const ei = (j + di) % n // rotate so ties do not always favour the first name
          if (!canTake(ei, di, s)) continue
          if (best < 0 || hours[ei] < hours[best] - 1e-9) best = ei
        }
        if (best >= 0) put(best, di, s)
      }
    }
  })

  // Balance: move a shift from the busiest to the idlest person when it narrows the gap.
  for (let pass = 0; pass < 200; pass++) {
    const order = emps.map((_, i) => i).sort((a, b) => hours[b] - hours[a])
    const hi = order[0]
    let moved = false
    for (const lo of [...order].reverse()) {
      if (lo === hi || hours[hi] - hours[lo] < 1e-9) continue
      for (let di = 0; di < days.length && !moved; di++) {
        const sid = grid[hi][di]
        const s = sid ? byId.get(sid) : undefined
        if (!s) continue
        const h = shiftHours(s)
        if (hours[hi] - h < hours[lo] + h - 1e-9 && hours[hi] - hours[lo] <= h) continue
        // Hand it over: free hi's cell, then see whether lo can take it.
        grid[hi][di] = ''
        weekWork[hi].set(wk[di], (weekWork[hi].get(wk[di]) ?? 1) - 1)
        if (canTake(lo, di, s)) {
          hours[hi] -= h
          put(lo, di, s)
          moved = true
        } else {
          grid[hi][di] = sid
          weekWork[hi].set(wk[di], (weekWork[hi].get(wk[di]) ?? 0) + 1)
        }
      }
      if (moved) break
    }
    if (!moved) break
  }
  return grid
}

export const DEFAULT_SHIFTS: { id: string; name: [string, string]; code: string; start: string; end: string }[] = [
  { id: 'p', name: ['Pagi', 'Morning'], code: 'P', start: '07:00', end: '15:00' },
  { id: 's', name: ['Siang', 'Afternoon'], code: 'S', start: '15:00', end: '23:00' },
  { id: 'm', name: ['Malam', 'Night'], code: 'M', start: '23:00', end: '07:00' },
]

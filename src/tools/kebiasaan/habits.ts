// Habit streaks, the contribution-style calendar and the Quran reading plan.
// Dates are ISO "YYYY-MM-DD" strings handled as UTC days, so the time zone
// never shifts a day. Pure functions; storage is in store.ts.

const DAY = 86400000
export const toDay = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / DAY
export const fromDay = (n: number) => new Date(n * DAY).toISOString().slice(0, 10)
/** Monday-based week number (days since a Monday). */
export const weekOf = (iso: string) => Math.floor((toDay(iso) + 3) / 7)

export interface Habit {
  id: string
  createdAt: number
  name: string
  freq: 'daily' | 'weekly'
  /** Times per week for weekly habits. */
  perWeek: number
  /** Days marked done. */
  days: string[]
  /** "HH:MM" reminder, or ''. */
  remind: string
}

/** Current streak: days in a row (daily) or weeks that met the target (weekly). A day or week still open does not break it. */
export function streak(h: Habit, today: string): number {
  const set = new Set(h.days)
  if (h.freq === 'daily') {
    let d = toDay(today)
    if (!set.has(fromDay(d))) d--
    let n = 0
    while (set.has(fromDay(d))) {
      n++
      d--
    }
    return n
  }
  const perWeek = new Map<number, number>()
  for (const x of set) perWeek.set(weekOf(x), (perWeek.get(weekOf(x)) ?? 0) + 1)
  let w = weekOf(today)
  if ((perWeek.get(w) ?? 0) < h.perWeek) w--
  let n = 0
  while ((perWeek.get(w) ?? 0) >= h.perWeek) {
    n++
    w--
  }
  return n
}

export function longestStreak(h: Habit): number {
  const days = [...new Set(h.days)].map(toDay).sort((a, b) => a - b)
  if (h.freq === 'daily') {
    let best = 0
    let run = 0
    let prev = -Infinity
    for (const d of days) {
      run = d === prev + 1 ? run + 1 : 1
      best = Math.max(best, run)
      prev = d
    }
    return best
  }
  const per = new Map<number, number>()
  for (const d of days) per.set(Math.floor((d + 3) / 7), (per.get(Math.floor((d + 3) / 7)) ?? 0) + 1)
  const ok = [...per].filter(([, c]) => c >= h.perWeek).map(([w]) => w).sort((a, b) => a - b)
  let best = 0
  let run = 0
  let prev = -Infinity
  for (const w of ok) {
    run = w === prev + 1 ? run + 1 : 1
    best = Math.max(best, run)
    prev = w
  }
  return best
}

/** Share of the last `n` days marked (daily) or of weeks that met the target (weekly), 0–1. */
export function rate(h: Habit, today: string, n = 30): number {
  const set = new Set(h.days)
  const end = toDay(today)
  if (h.freq === 'daily') {
    let c = 0
    for (let i = 0; i < n; i++) if (set.has(fromDay(end - i))) c++
    return c / n
  }
  const weeks = Math.max(1, Math.round(n / 7))
  const w0 = weekOf(today)
  let ok = 0
  for (let i = 0; i < weeks; i++) {
    let c = 0
    for (const x of set) if (weekOf(x) === w0 - i) c++
    if (c >= h.perWeek) ok++
  }
  return ok / weeks
}

/** A grid of weeks (columns, oldest first) × Monday..Sunday (rows); null for days in the future. */
export function heatmap(days: string[], today: string, weeks = 20): (boolean | null)[][] {
  const set = new Set(days)
  const t = toDay(today)
  const monday = t - ((t + 3) % 7)
  const cols: (boolean | null)[][] = []
  for (let w = weeks - 1; w >= 0; w--) {
    const col: (boolean | null)[] = []
    for (let d = 0; d < 7; d++) {
      const day = monday - w * 7 + d
      col.push(day > t ? null : set.has(fromDay(day)))
    }
    cols.push(col)
  }
  return cols
}

export const toggleDay = (days: string[], iso: string) => (days.includes(iso) ? days.filter((d) => d !== iso) : [...days, iso])

// ----------------------------------------------------------------- Quran

/** Pages in the standard Madinah mushaf (604) the Indonesian Mushaf Standar follows closely enough for planning. */
export const QURAN_PAGES = 604
/** First page of a juz in that mushaf (juz 1 = 1, then every 20 pages from 22). */
export const juzStart = (juz: number) => (juz <= 1 ? 1 : 2 + 20 * (juz - 1))
export const juzOfPage = (page: number) => Math.min(30, Math.max(1, page < 22 ? 1 : Math.floor((page - 2) / 20) + 1))

export interface Khatam {
  id: string
  createdAt: number
  /** How many complete readings to finish. */
  times: number
  /** First day of the plan. */
  start: string
  target: string
  /** Pages already read before the plan started. */
  before: number
  log: { date: string; pages: number }[]
}

export function khatamStats(k: Khatam, today: string) {
  const total = QURAN_PAGES * k.times
  const read = Math.min(total, k.before + k.log.reduce((a, l) => a + l.pages, 0))
  const left = total - read
  const daysLeft = Math.max(1, toDay(k.target) - toDay(today) + 1)
  const perDay = left / daysLeft
  // pace: pages logged over the last 7 days (or since the start, if shorter)
  const since = Math.min(toDay(today), Math.max(toDay(k.start), toDay(today) - 6)) // reading may begin before the plan does
  const span = toDay(today) - since + 1
  const recent = k.log.filter((l) => toDay(l.date) >= since && toDay(l.date) <= toDay(today)).reduce((a, l) => a + l.pages, 0)
  const pace = recent / span
  const eta = left <= 0 ? today : pace > 0 ? fromDay(toDay(today) + Math.ceil(left / pace)) : null
  const page = k.before + k.log.reduce((a, l) => a + l.pages, 0)
  return { total, read, left, daysLeft, perDay, perSalat: perDay / 5, pace, eta, onTrack: eta !== null && toDay(eta) <= toDay(k.target), currentPage: (page % QURAN_PAGES) + 1, currentJuz: juzOfPage((page % QURAN_PAGES) + 1) }
}

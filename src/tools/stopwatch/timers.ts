// Stopwatch and countdown state, stored as wall-clock timestamps so a reload,
// a background tab or a sleeping phone never loses time.

export interface Watch {
  /** Date.now() when it last started, or null while paused. */
  startedAt: number | null
  /** Time banked before the last start. */
  banked: number
  /** Elapsed totals at each lap press. */
  laps: number[]
}

export const NEW_WATCH: Watch = { startedAt: null, banked: 0, laps: [] }

export const elapsed = (w: Watch, now: number) => w.banked + (w.startedAt === null ? 0 : now - w.startedAt)

export const startWatch = (w: Watch, now: number): Watch => (w.startedAt === null ? { ...w, startedAt: now } : w)
export const pauseWatch = (w: Watch, now: number): Watch => (w.startedAt === null ? w : { ...w, banked: elapsed(w, now), startedAt: null })
export const lapWatch = (w: Watch, now: number): Watch => ({ ...w, laps: [...w.laps, elapsed(w, now)] })

/** Split times, plus which lap was fastest and slowest (when there are 3 or more). */
export function splits(laps: number[]) {
  const s = laps.map((t, i) => t - (i ? laps[i - 1] : 0))
  if (s.length < 3) return { s, best: -1, worst: -1 }
  let best = 0
  let worst = 0
  s.forEach((v, i) => {
    if (v < s[best]) best = i
    if (v > s[worst]) worst = i
  })
  return { s, best, worst }
}

export interface Countdown {
  id: string
  label: string
  /** Total length in ms. */
  total: number
  /** Date.now() at which it ends while running; null while paused. */
  endsAt: number | null
  /** Time left while paused. */
  left: number
  /** Set once it has rung, so it rings only once. */
  rang: boolean
}

export const remaining = (c: Countdown, now: number) => (c.endsAt === null ? c.left : c.endsAt - now)

export function newCountdown(total: number, label: string): Countdown {
  return { id: Math.random().toString(36).slice(2, 10), label, total, endsAt: null, left: total, rang: false }
}

export const runCountdown = (c: Countdown, now: number): Countdown =>
  c.endsAt !== null ? c : { ...c, endsAt: now + (c.left > 0 ? c.left : c.total), left: c.left > 0 ? c.left : c.total, rang: false }
export const pauseCountdown = (c: Countdown, now: number): Countdown => (c.endsAt === null ? c : { ...c, endsAt: null, left: Math.max(0, c.endsAt - now) })
export const resetCountdown = (c: Countdown): Countdown => ({ ...c, endsAt: null, left: c.total, rang: false })
export const addTime = (c: Countdown, ms: number): Countdown =>
  c.endsAt !== null ? { ...c, endsAt: c.endsAt + ms, total: c.total + ms, rang: false } : { ...c, left: c.left + ms, total: c.total + ms, rang: false }

/** "1:30" → 90 000 ms, "90" → 90 min, "1:02:03" → h:m:s. */
export function parseDuration(s: string): number | null {
  const parts = s.trim().split(/[:.]/).map((p) => p.trim())
  if (!parts.length || parts.some((p) => !/^\d+$/.test(p))) return null
  const n = parts.map(Number)
  if (n.length === 1) return n[0] * 60_000
  if (n.length === 2) return (n[0] * 60 + n[1]) * 1000
  if (n.length === 3) return (n[0] * 3600 + n[1] * 60 + n[2]) * 1000
  return null
}

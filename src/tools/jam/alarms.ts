// Alarms are wall-clock times checked once a second while the page is open.

export interface Alarm {
  id: string
  time: string // HH:MM
  label: string
  /** Days it repeats, 0 = Sunday; empty = once. */
  days: number[]
  on: boolean
  /** For one-off alarms: the YYYY-MM-DD HH:MM it last rang, so it rings once. */
  lastRang?: string
}

export const stampOf = (d: Date) => `${d.toLocaleDateString('sv')} ${d.toTimeString().slice(0, 5)}`

/** True when the alarm should ring in the minute of `d` and has not yet. */
export function isDue(a: Alarm, d: Date) {
  if (!a.on) return false
  if (d.toTimeString().slice(0, 5) !== a.time) return false
  if (a.days.length && !a.days.includes(d.getDay())) return false
  return a.lastRang !== stampOf(d)
}

/** Minutes until the alarm next rings, from `d`. */
export function minutesUntil(a: Alarm, d: Date) {
  const [h, m] = a.time.split(':').map(Number)
  const nowMin = d.getHours() * 60 + d.getMinutes()
  for (let add = 0; add <= 7; add++) {
    const day = (d.getDay() + add) % 7
    if (a.days.length && !a.days.includes(day)) continue
    const diff = add * 1440 + h * 60 + m - nowMin
    if (diff > 0) return diff
  }
  return 7 * 1440
}

/** UTC offset of a zone at a moment, in minutes. */
export function zoneOffset(zone: string, at: Date) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(at)
  const v = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  const asUtc = Date.UTC(v('year'), v('month') - 1, v('day'), v('hour') % 24, v('minute'))
  return Math.round((asUtc - Math.floor(at.getTime() / 60000) * 60000) / 60000)
}

export function allZones(): string[] {
  try {
    return (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf('timeZone')
  } catch {
    return ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura', 'Asia/Singapore', 'Asia/Tokyo', 'Asia/Riyadh', 'Europe/London', 'Europe/Amsterdam', 'America/New_York', 'America/Los_Angeles', 'Australia/Sydney']
  }
}

/** "Asia/Kuala_Lumpur" → "Kuala Lumpur" */
export const cityOf = (zone: string) => zone.split('/').pop()!.replace(/_/g, ' ')

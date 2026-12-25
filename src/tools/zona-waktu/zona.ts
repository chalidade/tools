// Pure logic for Zona Waktu & Jadwal Rapat. Time zones come from the browser's
// own Intl database (no library): offsets are read with formatToParts, local
// times are turned back into instants by a short fix-up loop. Also finds the
// hours that fall inside everyone's working day and writes the invitation
// text and an .ics file. No DOM — so it can be checked with plain node.

export interface City {
  /** Id for the list, IANA zone for Intl. */
  zone: string
  id: string
  en: string
  /** Short zone label shown for Indonesia. */
  tag?: string
}

export const CITIES: City[] = [
  { zone: 'Asia/Jakarta', id: 'Jakarta', en: 'Jakarta', tag: 'WIB' },
  { zone: 'Asia/Makassar', id: 'Makassar', en: 'Makassar', tag: 'WITA' },
  { zone: 'Asia/Jayapura', id: 'Jayapura', en: 'Jayapura', tag: 'WIT' },
  { zone: 'Asia/Singapore', id: 'Singapura', en: 'Singapore' },
  { zone: 'Asia/Kuala_Lumpur', id: 'Kuala Lumpur', en: 'Kuala Lumpur' },
  { zone: 'Asia/Bangkok', id: 'Bangkok', en: 'Bangkok' },
  { zone: 'Asia/Manila', id: 'Manila', en: 'Manila' },
  { zone: 'Asia/Ho_Chi_Minh', id: 'Ho Chi Minh', en: 'Ho Chi Minh City' },
  { zone: 'Asia/Hong_Kong', id: 'Hong Kong', en: 'Hong Kong' },
  { zone: 'Asia/Shanghai', id: 'Shanghai', en: 'Shanghai' },
  { zone: 'Asia/Taipei', id: 'Taipei', en: 'Taipei' },
  { zone: 'Asia/Tokyo', id: 'Tokyo', en: 'Tokyo' },
  { zone: 'Asia/Seoul', id: 'Seoul', en: 'Seoul' },
  { zone: 'Asia/Dhaka', id: 'Dhaka', en: 'Dhaka' },
  { zone: 'Asia/Kolkata', id: 'Mumbai / New Delhi', en: 'Mumbai / New Delhi' },
  { zone: 'Asia/Karachi', id: 'Karachi', en: 'Karachi' },
  { zone: 'Asia/Dubai', id: 'Dubai', en: 'Dubai' },
  { zone: 'Asia/Riyadh', id: 'Riyadh / Makkah', en: 'Riyadh / Makkah' },
  { zone: 'Africa/Cairo', id: 'Kairo', en: 'Cairo' },
  { zone: 'Europe/Istanbul', id: 'Istanbul', en: 'Istanbul' },
  { zone: 'Europe/Moscow', id: 'Moskow', en: 'Moscow' },
  { zone: 'Africa/Nairobi', id: 'Nairobi', en: 'Nairobi' },
  { zone: 'Africa/Johannesburg', id: 'Johannesburg', en: 'Johannesburg' },
  { zone: 'Africa/Lagos', id: 'Lagos', en: 'Lagos' },
  { zone: 'Europe/Amsterdam', id: 'Amsterdam', en: 'Amsterdam' },
  { zone: 'Europe/Berlin', id: 'Berlin', en: 'Berlin' },
  { zone: 'Europe/Paris', id: 'Paris', en: 'Paris' },
  { zone: 'Europe/London', id: 'London', en: 'London' },
  { zone: 'America/Sao_Paulo', id: 'São Paulo', en: 'São Paulo' },
  { zone: 'America/New_York', id: 'New York', en: 'New York' },
  { zone: 'America/Toronto', id: 'Toronto', en: 'Toronto' },
  { zone: 'America/Chicago', id: 'Chicago', en: 'Chicago' },
  { zone: 'America/Denver', id: 'Denver', en: 'Denver' },
  { zone: 'America/Los_Angeles', id: 'Los Angeles', en: 'Los Angeles' },
  { zone: 'Pacific/Honolulu', id: 'Honolulu', en: 'Honolulu' },
  { zone: 'Australia/Perth', id: 'Perth', en: 'Perth' },
  { zone: 'Australia/Sydney', id: 'Sydney', en: 'Sydney' },
  { zone: 'Pacific/Auckland', id: 'Auckland', en: 'Auckland' },
]

export const INDONESIA = ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura']

export interface Parts {
  y: number
  m: number
  d: number
  h: number
  min: number
  /** 0 = Sunday */
  dow: number
}

const fmtCache = new Map<string, Intl.DateTimeFormat>()
function fmt(zone: string) {
  let f = fmtCache.get(zone)
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', weekday: 'short' })
    fmtCache.set(zone, f)
  }
  return f
}
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** Wall-clock parts of an instant (ms) in a zone. */
export function partsIn(ms: number, zone: string): Parts {
  const o: Record<string, string> = {}
  for (const p of fmt(zone).formatToParts(new Date(ms))) o[p.type] = p.value
  return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, min: +o.minute, dow: WD.indexOf(o.weekday) }
}

/** Offset from UTC in minutes at an instant (+420 for Jakarta). */
export function offsetMin(ms: number, zone: string): number {
  const p = partsIn(ms, zone)
  const asUtc = Date.UTC(p.y, p.m - 1, p.d, p.h, p.min)
  return Math.round((asUtc - Math.floor(ms / 60000) * 60000) / 60000)
}

/** The instant when a zone's clock reads the given date and time. */
export function instantAt(zone: string, y: number, m: number, d: number, h: number, min: number): number {
  const guess = Date.UTC(y, m - 1, d, h, min)
  let ms = guess - offsetMin(guess, zone) * 60000
  // The offset at the first guess may differ across a DST change: correct once more.
  ms = guess - offsetMin(ms, zone) * 60000
  return ms
}

export function offsetLabel(min: number): string {
  const s = min < 0 ? '−' : '+'
  const a = Math.abs(min)
  return `UTC${s}${Math.floor(a / 60)}${a % 60 ? ':' + String(a % 60).padStart(2, '0') : ''}`
}

export interface Hours {
  from: number
  to: number
}

const inHours = (p: Parts, w: Hours) => {
  const t = p.h + p.min / 60
  return t >= w.from && t < w.to
}

/**
 * Slots of `step` minutes in the base zone's day `date` (YYYY-MM-DD) where every
 * zone is inside its own working hours (`weekdaysOnly` also requires Mon–Fri locally).
 * Returns merged runs as [start, end) instants.
 */
export function commonWindows(zones: string[], baseZone: string, date: string, work: Hours, weekdaysOnly = true, step = 30): [number, number][] {
  const [y, m, d] = date.split('-').map(Number)
  const day0 = instantAt(baseZone, y, m, d, 0, 0)
  const runs: [number, number][] = []
  let open = -1
  for (let t = 0; t <= 24 * 60; t += step) {
    const ms = day0 + t * 60000
    const ok = t < 24 * 60 && zones.every((z) => {
      const p = partsIn(ms, z)
      return inHours(p, work) && (!weekdaysOnly || (p.dow >= 1 && p.dow <= 5))
    })
    if (ok && open < 0) open = ms
    if (!ok && open >= 0) {
      runs.push([open, ms])
      open = -1
    }
  }
  return runs
}

const two = (n: number) => String(n).padStart(2, '0')
export const clock = (p: Parts) => `${two(p.h)}.${two(p.min)}`

/** Plain-text invitation: the same meeting in every city. */
export function inviteText(o: { title: string; start: number; durationMin: number; zones: { zone: string; name: string }[]; locale: string; link?: string; agenda?: string[] }): string {
  const lines: string[] = [o.title || 'Meeting', '']
  for (const z of o.zones) {
    const p = partsIn(o.start, z.zone)
    const e = partsIn(o.start + o.durationMin * 60000, z.zone)
    const day = new Date(Date.UTC(p.y, p.m - 1, p.d)).toLocaleDateString(o.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    lines.push(`${z.name}: ${day}, ${clock(p)}–${clock(e)} (${offsetLabel(offsetMin(o.start, z.zone))})`)
  }
  if (o.agenda?.length) lines.push('', ...o.agenda.map((a, i) => `${i + 1}. ${a}`))
  if (o.link) lines.push('', o.link)
  return lines.join('\n')
}

const icsEsc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
const icsTime = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

/** A single-event .ics in UTC, so every calendar shows it at the right local time. */
export function icsFile(o: { title: string; start: number; durationMin: number; description: string; location?: string; uid: string }): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//toowl//zona-waktu//ID',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${o.uid}@toowl`,
    `DTSTAMP:${icsTime(Date.now())}`,
    `DTSTART:${icsTime(o.start)}`,
    `DTEND:${icsTime(o.start + o.durationMin * 60000)}`,
    `SUMMARY:${icsEsc(o.title || 'Meeting')}`,
    `DESCRIPTION:${icsEsc(o.description)}`,
    ...(o.location ? [`LOCATION:${icsEsc(o.location)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

/** Agenda timer: which item is running after `elapsedSec`, and how long is left on it. */
export function agendaAt(items: { minutes: number }[], elapsedSec: number): { index: number; left: number; over: boolean } {
  let acc = 0
  for (let i = 0; i < items.length; i++) {
    const len = Math.max(0, items[i].minutes) * 60
    if (elapsedSec < acc + len) return { index: i, left: acc + len - elapsedSec, over: false }
    acc += len
  }
  return { index: items.length - 1, left: 0, over: true }
}

import { locale, tr } from '@/lib/i18n'

export const ZONES = [
  { zone: 'Asia/Jakarta', label: 'WIB' },
  { zone: 'Asia/Makassar', label: 'WITA' },
  { zone: 'Asia/Jayapura', label: 'WIT' },
  { zone: 'UTC', label: 'UTC' },
]

/** Epoch in seconds, milliseconds, microseconds or nanoseconds (by digit count), or any date text Date can read. */
export function parseInput(raw: string): { date: Date; unit?: string } | null {
  const v = raw.trim()
  if (!v) return null
  if (/^-?\d+(\.\d+)?$/.test(v)) {
    const n = Number(v)
    const digits = v.replace(/^-/, '').split('.')[0].length
    if (digits <= 11) return { date: new Date(n * 1000), unit: tr('detik', 'seconds') }
    if (digits <= 14) return { date: new Date(n), unit: tr('milidetik', 'milliseconds') }
    if (digits <= 17) return { date: new Date(n / 1000), unit: tr('mikrodetik', 'microseconds') }
    return { date: new Date(n / 1e6), unit: tr('nanodetik', 'nanoseconds') }
  }
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? null : { date: d }
}

export function relative(date: Date, now: number) {
  const diff = (date.getTime() - now) / 1000
  const rtf = new Intl.RelativeTimeFormat(locale(), { numeric: 'auto' })
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
    ['second', 1],
  ]
  const [unit, secs] = units.find(([, s]) => Math.abs(diff) >= s) ?? units[units.length - 1]
  return rtf.format(Math.round(diff / secs), unit)
}

export const inZone = (date: Date, timeZone: string) =>
  new Intl.DateTimeFormat(locale(), {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date)

/** The wall-clock fields of a date in a zone, for the date-to-epoch input. */
export function wallClock(date: Date, timeZone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  )
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour === '24' ? '00' : parts.hour}:${parts.minute}:${parts.second}`
}

/** A wall-clock time in a zone → the instant it names. */
export function fromWallClock(value: string, timeZone: string) {
  const asUtc = new Date(value + 'Z')
  if (Number.isNaN(asUtc.getTime())) return null
  // Shift by the zone's offset at that moment (twice, to settle across a DST change).
  let t = asUtc.getTime()
  for (let i = 0; i < 2; i++) t = asUtc.getTime() - (new Date(wallClock(new Date(t), timeZone) + 'Z').getTime() - t)
  return new Date(t)
}

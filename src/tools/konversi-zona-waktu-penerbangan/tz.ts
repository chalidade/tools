// Wall-clock time in an IANA zone ⇄ UTC, with Intl only (no tz database
// shipped). Airports are a short list of common ones for Indonesian crews.

export const AIRPORTS: [string, string, string][] = [
  ['CGK', 'Jakarta Soekarno-Hatta', 'Asia/Jakarta'],
  ['HLP', 'Jakarta Halim', 'Asia/Jakarta'],
  ['SUB', 'Surabaya', 'Asia/Jakarta'],
  ['KNO', 'Medan Kualanamu', 'Asia/Jakarta'],
  ['YIA', 'Yogyakarta', 'Asia/Jakarta'],
  ['SRG', 'Semarang', 'Asia/Jakarta'],
  ['PDG', 'Padang', 'Asia/Jakarta'],
  ['PLM', 'Palembang', 'Asia/Jakarta'],
  ['BTH', 'Batam', 'Asia/Jakarta'],
  ['PNK', 'Pontianak', 'Asia/Pontianak'],
  ['DPS', 'Bali Denpasar', 'Asia/Makassar'],
  ['UPG', 'Makassar', 'Asia/Makassar'],
  ['BPN', 'Balikpapan', 'Asia/Makassar'],
  ['LOP', 'Lombok', 'Asia/Makassar'],
  ['MDC', 'Manado', 'Asia/Makassar'],
  ['KOE', 'Kupang', 'Asia/Makassar'],
  ['DJJ', 'Jayapura', 'Asia/Jayapura'],
  ['AMQ', 'Ambon', 'Asia/Jayapura'],
  ['TIM', 'Timika', 'Asia/Jayapura'],
  ['SIN', 'Singapore', 'Asia/Singapore'],
  ['KUL', 'Kuala Lumpur', 'Asia/Kuala_Lumpur'],
  ['BKK', 'Bangkok', 'Asia/Bangkok'],
  ['MNL', 'Manila', 'Asia/Manila'],
  ['HKG', 'Hong Kong', 'Asia/Hong_Kong'],
  ['PVG', 'Shanghai', 'Asia/Shanghai'],
  ['NRT', 'Tokyo Narita', 'Asia/Tokyo'],
  ['ICN', 'Seoul Incheon', 'Asia/Seoul'],
  ['DEL', 'Delhi', 'Asia/Kolkata'],
  ['DXB', 'Dubai', 'Asia/Dubai'],
  ['DOH', 'Doha', 'Asia/Qatar'],
  ['JED', 'Jeddah', 'Asia/Riyadh'],
  ['MED', 'Madinah', 'Asia/Riyadh'],
  ['IST', 'Istanbul', 'Europe/Istanbul'],
  ['AMS', 'Amsterdam', 'Europe/Amsterdam'],
  ['LHR', 'London Heathrow', 'Europe/London'],
  ['FRA', 'Frankfurt', 'Europe/Berlin'],
  ['CDG', 'Paris', 'Europe/Paris'],
  ['SYD', 'Sydney', 'Australia/Sydney'],
  ['MEL', 'Melbourne', 'Australia/Melbourne'],
  ['PER', 'Perth', 'Australia/Perth'],
  ['DRW', 'Darwin', 'Australia/Darwin'],
  ['LAX', 'Los Angeles', 'America/Los_Angeles'],
  ['JFK', 'New York JFK', 'America/New_York'],
]

/** Offset of `zone` from UTC at instant `ms`, in minutes. */
export function offsetMin(zone: string, ms: number) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ms))
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  const asUtc = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second'))
  return Math.round((asUtc - Math.floor(ms / 1000) * 1000) / 60000)
}

/** "2026-12-20" + "14:30" read as wall time in `zone` → UTC ms. */
export function zonedToUtc(date: string, time: string, zone: string) {
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = time.split(':').map(Number)
  const guess = Date.UTC(y, m - 1, d, hh, mm)
  let utc = guess - offsetMin(zone, guess) * 60000
  utc = guess - offsetMin(zone, utc) * 60000
  return utc
}

export function wall(ms: number, zone: string, loc: string) {
  return new Date(ms).toLocaleString(loc, { timeZone: zone, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
}

export const utcStamp = (ms: number) => {
  const d = new Date(ms)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)} ${p(d.getUTCHours())}${p(d.getUTCMinutes())}Z`
}

export const offLabel = (min: number) => `UTC${min >= 0 ? '+' : '−'}${Math.floor(Math.abs(min) / 60)}${Math.abs(min) % 60 ? `:${String(Math.abs(min) % 60).padStart(2, '0')}` : ''}`

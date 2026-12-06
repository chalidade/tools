import data from '../date-calculator/holidays.json'

/** Public holidays and joint leave (cuti bersama) per year, from the SKB 3 Menteri in holidays.json. */
export interface Day {
  date: string
  name: string
  kind: 'libur' | 'cuti'
}

const years = data.years as Record<string, Record<string, string>>
const cuti = data.cutiBersama as Record<string, Record<string, string>>

export const YEARS = Object.keys(years).map(Number).sort((a, b) => a - b)

export function daysOff(year: number): Day[] {
  const out: Day[] = [
    ...Object.entries(years[year] ?? {}).map(([date, name]) => ({ date, name, kind: 'libur' as const })),
    ...Object.entries(cuti[year] ?? {}).map(([date, name]) => ({ date, name, kind: 'cuti' as const })),
  ]
  return out.sort((a, b) => a.date.localeCompare(b.date))
}

const utc = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}
const iso = (d: Date) => d.toISOString().slice(0, 10)
const plus = (s: string, n: number) => iso(new Date(utc(s).getTime() + n * 86_400_000))
const weekend = (s: string) => {
  const w = utc(s).getUTCDay()
  return w === 0 || w === 6
}

export interface Stretch {
  from: string
  to: string
  days: number
  /** Holidays and joint leave inside the stretch. */
  names: string[]
}

/**
 * Long weekends: runs of 3+ days off in a row (weekends, holidays and, when
 * withCuti, joint leave) that contain at least one holiday or leave day.
 */
export function longWeekends(year: number, withCuti: boolean): Stretch[] {
  const off = new Map(daysOff(year).filter((d) => withCuti || d.kind === 'libur').map((d) => [d.date, d.name]))
  const isOff = (s: string) => weekend(s) || off.has(s)
  const out: Stretch[] = []
  for (let s = `${year}-01-01`; s <= `${year}-12-31`; s = plus(s, 1)) {
    if (!isOff(s) || isOff(plus(s, -1))) continue
    let e = s
    while (isOff(plus(e, 1))) e = plus(e, 1)
    const names: string[] = []
    for (let d = s; d <= e; d = plus(d, 1)) if (off.has(d) && !names.includes(off.get(d)!)) names.push(off.get(d)!)
    const days = Math.round((utc(e).getTime() - utc(s).getTime()) / 86_400_000) + 1
    if (days >= 3 && names.length) out.push({ from: s, to: e, days, names })
  }
  return out
}

export interface Bridge {
  /** The working day to take as leave. */
  date: string
  /** Days off in a row with that one day of leave. */
  days: number
  from: string
  to: string
  names: string[]
}

/** "Hari kejepit": one working day between days off; taking it as leave joins them. */
export function bridgeDays(year: number, withCuti: boolean): Bridge[] {
  const off = new Map(daysOff(year).filter((d) => withCuti || d.kind === 'libur').map((d) => [d.date, d.name]))
  const isOff = (s: string) => weekend(s) || off.has(s)
  const out: Bridge[] = []
  for (let s = `${year}-01-01`; s <= `${year}-12-31`; s = plus(s, 1)) {
    if (isOff(s) || !isOff(plus(s, -1)) || !isOff(plus(s, 1))) continue
    let a = plus(s, -1)
    while (isOff(plus(a, -1))) a = plus(a, -1)
    let b = plus(s, 1)
    while (isOff(plus(b, 1))) b = plus(b, 1)
    const names: string[] = []
    for (let d = a; d <= b; d = plus(d, 1)) if (off.has(d) && !names.includes(off.get(d)!)) names.push(off.get(d)!)
    if (!names.length) continue
    const days = Math.round((utc(b).getTime() - utc(a).getTime()) / 86_400_000) + 1
    if (days >= 4) out.push({ date: s, days, from: a, to: b, names })
  }
  return out
}

const NAMES_EN: [RegExp, string][] = [
  [/^Cuti Bersama (.+)$/, 'Joint leave: $1'],
  [/^Tahun Baru Masehi$/, 'New Year’s Day'],
  [/^Isra Mi'raj Nabi Muhammad SAW/, 'Isra and Mi’raj'],
  [/^Tahun Baru Imlek/, 'Chinese New Year'],
  [/^Hari Raya Nyepi \(Tahun Baru Saka (\d+)\)$/, 'Nyepi (Saka New Year $1)'],
  [/^Idul Fitri (\d+) H$/, 'Eid al-Fitr $1 AH'],
  [/^Idul Adha (\d+) H$/, 'Eid al-Adha $1 AH'],
  [/^Wafat Yesus Kristus$/, 'Good Friday'],
  [/^Hari Paskah$/, 'Easter Sunday'],
  [/^Hari Buruh Internasional$/, 'Labour Day'],
  [/^Kenaikan Yesus Kristus$/, 'Ascension Day'],
  [/^Hari Raya Waisak (\d+)$/, 'Vesak $1'],
  [/^Hari Lahir Pancasila$/, 'Pancasila Day'],
  [/^Tahun Baru Islam (\d+) H$/, 'Islamic New Year $1 AH'],
  [/^Maulid Nabi Muhammad SAW$/, 'Prophet Muhammad’s Birthday'],
  [/^Hari Kemerdekaan RI$/, 'Independence Day'],
  [/^Hari Raya Natal$/, 'Christmas Day'],
  [/^Natal$/, 'Christmas'],
  [/^Waisak$/, 'Vesak'],
  [/^Nyepi$/, 'Nyepi'],
  [/^Idul Fitri$/, 'Eid al-Fitr'],
  [/^Idul Adha$/, 'Eid al-Adha'],
  [/^Tahun Baru Imlek$/, 'Chinese New Year'],
]

/** A holiday's name in English (the decree's names are Indonesian). */
export function holidayName(name: string, en: boolean): string {
  if (!en) return name
  for (const [re, to] of NAMES_EN) {
    if (!re.test(name)) continue
    const out = name.replace(re, to)
    // "Joint leave: Idul Fitri" → translate the rest too.
    return out.startsWith('Joint leave: ') ? `Joint leave: ${holidayName(out.slice(13), true)}` : out
  }
  return name
}

const MONTHS_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAYS_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** "Jumat, 1 Januari" / "Friday, 1 January" without Intl, so static pages read the same everywhere. */
export function longDate(s: string, en = false) {
  const d = utc(s)
  return `${(en ? DAYS_EN : DAYS_ID)[d.getUTCDay()]}, ${d.getUTCDate()} ${(en ? MONTHS_EN : MONTHS_ID)[d.getUTCMonth()]}`
}

/** Plain-text lists for the static pages' FAQ (read by search engines without JavaScript). */
export function holidayListText(year: number, kind: Day['kind'], en = false) {
  return daysOff(year)
    .filter((d) => d.kind === kind)
    .map((d) => `${longDate(d.date, en)}: ${holidayName(d.name, en)}`)
    .join('; ')
}

export function longWeekendText(year: number, en = false) {
  return longWeekends(year, true)
    .map((w) => `${longDate(w.from, en)} – ${longDate(w.to, en)} (${w.days} ${en ? 'days' : 'hari'}, ${w.names.map((n) => holidayName(n, en)).join(', ')})`)
    .join('; ')
}

export function bridgeText(year: number, en = false) {
  return bridgeDays(year, true)
    .map((b) => `${longDate(b.date, en)} → ${b.days} ${en ? 'days off' : 'hari libur'} (${longDate(b.from, en)} – ${longDate(b.to, en)})`)
    .join('; ')
}

export { iso as toISO, plus as addDaysISO, utc as parseISO }

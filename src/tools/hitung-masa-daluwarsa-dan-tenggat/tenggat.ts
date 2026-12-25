// Court deadlines in Indonesian procedure and the limitation period for
// prosecution. A deadline of N days ends N days after the start date (the
// start day itself is not counted); working-day deadlines skip weekends and
// the national holidays in kalender/holidays.ts. Courts differ on a last day
// that falls on a holiday, so moving it is a choice, off by default.

import { YEARS, daysOff } from '@/tools/kalender/holidays'

export type Group = 'pidana' | 'perdata' | 'tun' | 'phi' | 'niaga'
export interface Rule {
  id: string
  group: Group
  name: [string, string]
  days: number
  work?: boolean
  /** What the count starts from. */
  from: [string, string]
  basis: string
}

export const RULES: Rule[] = [
  { id: 'banding-pidana', group: 'pidana', name: ['Permohonan banding', 'Appeal (banding)'], days: 7, from: ['putusan dijatuhkan, atau diberitahukan bila terdakwa tidak hadir', 'judgment pronounced, or served if the defendant was absent'], basis: 'Pasal 285 UU 20/2025 (KUHAP)' },
  { id: 'memori-banding-pidana', group: 'pidana', name: ['Memori banding penuntut umum', 'Prosecutor’s appeal brief'], days: 7, from: ['permohonan banding', 'the appeal request'], basis: 'Pasal 289 UU 20/2025 (KUHAP)' },
  { id: 'kasasi-pidana', group: 'pidana', name: ['Permohonan kasasi', 'Cassation (kasasi)'], days: 14, from: ['putusan banding dibacakan', 'the appeal judgment was read'], basis: 'Pasal 300 ayat (1) UU 20/2025 (KUHAP)' },
  { id: 'memori-kasasi-pidana', group: 'pidana', name: ['Memori kasasi', 'Cassation brief'], days: 14, from: ['permohonan kasasi', 'the cassation request'], basis: 'Pasal 303 ayat (1) UU 20/2025 (KUHAP)' },
  { id: 'banding-perdata', group: 'perdata', name: ['Permohonan banding', 'Appeal (banding)'], days: 14, from: ['putusan diucapkan, atau diberitahukan bila tidak hadir', 'judgment pronounced, or served if absent'], basis: 'Pasal 7 UU 20/1947; Pasal 199 RBg' },
  { id: 'verzet', group: 'perdata', name: ['Perlawanan (verzet) putusan verstek', 'Opposition to a default judgment (verzet)'], days: 14, from: ['pemberitahuan putusan verstek', 'service of the default judgment'], basis: 'Pasal 129 HIR' },
  { id: 'kasasi-perdata', group: 'perdata', name: ['Permohonan kasasi', 'Cassation (kasasi)'], days: 14, from: ['putusan banding diberitahukan', 'the appeal judgment was served'], basis: 'Pasal 46 ayat (1) UU 14/1985 jo. UU 3/2009 (MA)' },
  { id: 'memori-kasasi-perdata', group: 'perdata', name: ['Memori kasasi', 'Cassation brief'], days: 14, from: ['permohonan kasasi dicatat', 'the cassation request was registered'], basis: 'Pasal 47 ayat (1) UU 14/1985 (MA)' },
  { id: 'kontra-kasasi', group: 'perdata', name: ['Kontra memori kasasi', 'Reply to the cassation brief'], days: 14, from: ['menerima salinan memori kasasi', 'receipt of the cassation brief'], basis: 'Pasal 47 ayat (3) UU 14/1985 (MA)' },
  { id: 'pk', group: 'perdata', name: ['Peninjauan kembali (PK)', 'Case review (PK)'], days: 180, from: ['putusan berkekuatan hukum tetap diberitahukan, atau novum ditemukan', 'the final judgment was served, or new evidence found'], basis: 'Pasal 69 UU 14/1985 (MA)' },
  { id: 'gugatan-tun', group: 'tun', name: ['Gugatan TUN', 'Administrative claim'], days: 90, from: ['keputusan diterima atau diumumkan', 'the decision was received or announced'], basis: 'Pasal 55 UU 5/1986 (PTUN)' },
  { id: 'banding-tun', group: 'tun', name: ['Permohonan banding', 'Appeal (banding)'], days: 14, from: ['putusan diberitahukan secara sah', 'the judgment was lawfully served'], basis: 'Pasal 123 ayat (1) UU 5/1986 (PTUN)' },
  { id: 'kasasi-tun', group: 'tun', name: ['Permohonan kasasi', 'Cassation (kasasi)'], days: 14, from: ['putusan banding diberitahukan', 'the appeal judgment was served'], basis: 'Pasal 46 ayat (1) UU 14/1985 (MA)' },
  { id: 'kasasi-phi', group: 'phi', name: ['Permohonan kasasi PHI', 'Labour court cassation'], days: 14, work: true, from: ['putusan dibacakan (bila hadir) atau pemberitahuan diterima', 'judgment read (if present) or service received'], basis: 'Pasal 110 UU 2/2004 (PPHI)' },
  { id: 'kasasi-pailit', group: 'niaga', name: ['Kasasi putusan pailit', 'Cassation of a bankruptcy ruling'], days: 8, from: ['putusan diucapkan', 'the ruling was pronounced'], basis: 'Pasal 11 ayat (2) UU 37/2004 (Kepailitan)' },
]

export const GROUPS: { id: Group; name: [string, string] }[] = [
  { id: 'pidana', name: ['Pidana', 'Criminal'] },
  { id: 'perdata', name: ['Perdata / Agama', 'Civil / Religious'] },
  { id: 'tun', name: ['Tata usaha negara', 'Administrative'] },
  { id: 'phi', name: ['Hubungan industrial', 'Labour'] },
  { id: 'niaga', name: ['Niaga', 'Commercial'] },
]

const utc = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}
export const isoOf = (d: Date) => d.toISOString().slice(0, 10)
export const addDays = (iso: string, n: number) => isoOf(new Date(utc(iso).getTime() + n * 86_400_000))
export const weekday = (iso: string) => utc(iso).getUTCDay()
export const daysBetween = (a: string, b: string) => Math.round((utc(b).getTime() - utc(a).getTime()) / 86_400_000)

export interface CountOptions {
  /** Joint leave (cuti bersama) also counts as a day off. */
  cuti: boolean
  /** Move a last day that falls on a weekend/holiday to the next working day. */
  shift: boolean
}

/** Date → holiday name, for the years that have data. */
export function holidayMap(cuti: boolean, years: number[]) {
  const m = new Map<string, string>()
  for (const y of years) for (const d of daysOff(y)) if (cuti || d.kind === 'libur') m.set(d.date, d.name)
  return m
}

export interface Deadline {
  date: string
  /** Name of the holiday the unshifted last day falls on, or 'weekend'. */
  offOn?: string
  shifted: boolean
  /** False when the count runs through a year with no holiday data. */
  holidaysKnown: boolean
}

export function deadline(start: string, days: number, work: boolean, o: CountOptions): Deadline {
  const y0 = utc(start).getUTCFullYear()
  const years = [y0, y0 + 1, y0 + 2]
  const off = holidayMap(o.cuti, years)
  const isOff = (iso: string) => weekday(iso) % 6 === 0 || off.has(iso)
  let d = start
  if (work) {
    let n = 0
    while (n < days) {
      d = addDays(d, 1)
      if (!isOff(d)) n++
    }
  } else d = addDays(start, days)
  const offOn = isOff(d) ? (off.get(d) ?? 'weekend') : undefined
  let shifted = false
  if (o.shift && offOn) {
    while (isOff(d)) d = addDays(d, 1)
    shifted = true
  }
  const last = utc(d).getUTCFullYear()
  const holidaysKnown = YEARS.includes(y0) && YEARS.includes(last)
  return { date: d, offOn, shifted, holidaysKnown }
}

// ---------------------------------------------------------------- limitation

export interface Limit {
  id: string
  name: [string, string]
  years: number
}
/** UU 1/2023 (KUHP), in force 2 Jan 2026: Pasal 136 ayat (1). */
export const LIMITS_NEW: Limit[] = [
  { id: 'a', name: ['Penjara paling lama 1 tahun dan/atau denda paling banyak kategori III', 'Up to 1 year in prison and/or a category III fine at most'], years: 3 },
  { id: 'b', name: ['Penjara lebih dari 1 sampai 3 tahun', 'Over 1 and up to 3 years in prison'], years: 6 },
  { id: 'c', name: ['Penjara lebih dari 3 sampai 7 tahun', 'Over 3 and up to 7 years in prison'], years: 12 },
  { id: 'd', name: ['Penjara lebih dari 7 sampai 15 tahun', 'Over 7 and up to 15 years in prison'], years: 18 },
  { id: 'e', name: ['Penjara paling lama 20 tahun, seumur hidup, atau mati', 'Up to 20 years, life, or death'], years: 20 },
]
/** Old KUHP (Wetboek van Strafrecht), Pasal 78 ayat (1), for acts before 2 Jan 2026. */
export const LIMITS_OLD: Limit[] = [
  { id: 'a', name: ['Pelanggaran dan kejahatan percetakan', 'Misdemeanours and printing offences'], years: 1 },
  { id: 'b', name: ['Denda, kurungan, atau penjara paling lama 3 tahun', 'Fine, detention, or up to 3 years in prison'], years: 6 },
  { id: 'c', name: ['Penjara lebih dari 3 tahun', 'Over 3 years in prison'], years: 12 },
  { id: 'd', name: ['Pidana mati atau seumur hidup', 'Death or life imprisonment'], years: 18 },
]

/** The day prosecution lapses: the count starts the day after the act. */
export function limitEnd(act: string, years: number, child: boolean) {
  const start = addDays(act, 1)
  const d = utc(start)
  if (!child) {
    d.setUTCFullYear(d.getUTCFullYear() + years)
    return isoOf(d)
  }
  // A child's period is a third (Pasal 136 ayat (2)): in whole months.
  d.setUTCMonth(d.getUTCMonth() + Math.round((years * 12) / 3))
  return isoOf(d)
}

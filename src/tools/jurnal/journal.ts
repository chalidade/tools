// Pure helpers for the journal: dates, moods, tags, calendar grid, "this day
// in earlier years" and the plain-text export. No browser storage in here.

export interface Entry {
  /** YYYY-MM-DD, also the record id. */
  date: string
  text: string
  /** 0 = none, 1..5 = awful..great. */
  mood: number
  tags: string[]
  /** JPEG data URLs, already scaled down. */
  photos: string[]
  updated: number
}

export const MOODS: { value: number; emoji: string; id: string; en: string }[] = [
  { value: 1, emoji: '😞', id: 'Sangat buruk', en: 'Awful' },
  { value: 2, emoji: '🙁', id: 'Kurang baik', en: 'Bad' },
  { value: 3, emoji: '😐', id: 'Biasa saja', en: 'Okay' },
  { value: 4, emoji: '🙂', id: 'Baik', en: 'Good' },
  { value: 5, emoji: '😄', id: 'Sangat baik', en: 'Great' },
]

export const MAX_PHOTOS = 6

const pad = (n: number) => String(n).padStart(2, '0')
export const dateKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parseKey = (k: string) => {
  const [y, m, d] = k.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const isKey = (k: unknown): k is string => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k) && dateKey(parseKey(k)) === k

export const blankEntry = (date: string): Entry => ({ date, text: '', mood: 0, tags: [], photos: [], updated: Date.now() })

export const isEmpty = (e: Entry) => !e.text.trim() && !e.mood && !e.tags.length && !e.photos.length

/** "#kerja, Keluarga  rumah" → ['kerja', 'keluarga', 'rumah'] (lowercase, no #, unique). */
export function parseTags(s: string): string[] {
  const out: string[] = []
  for (const raw of s.split(/[\s,;]+/)) {
    const t = raw.replace(/^#+/, '').toLowerCase().slice(0, 30)
    if (t && !out.includes(t)) out.push(t)
  }
  return out.slice(0, 12)
}

/** Weeks of a month, Monday first; null pads the grid. */
export function monthGrid(year: number, month: number): (string | null)[][] {
  const first = new Date(year, month, 1)
  const lead = (first.getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  const cells: (string | null)[] = Array(lead).fill(null)
  for (let d = 1; d <= days; d++) cells.push(dateKey(new Date(year, month, d)))
  while (cells.length % 7) cells.push(null)
  const weeks: (string | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

/** Entries written on the same month and day in earlier years, newest year first. */
export function onThisDay(all: Entry[], key: string): Entry[] {
  const md = key.slice(5)
  const year = +key.slice(0, 4)
  return all
    .filter((e) => e.date.slice(5) === md && +e.date.slice(0, 4) < year)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

/** Consecutive days with an entry, counted back from `key` (or from yesterday when `key` is still empty). */
export function streak(dates: Set<string>, key: string): number {
  const d = parseKey(key)
  if (!dates.has(key)) d.setDate(d.getDate() - 1)
  let n = 0
  while (dates.has(dateKey(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export function search(all: Entry[], q: string, tag: string): Entry[] {
  const w = q.trim().toLowerCase()
  return all
    .filter((e) => (!tag || e.tags.includes(tag)) && (!w || e.text.toLowerCase().includes(w) || e.tags.some((t) => t.includes(w))))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

export function allTags(all: Entry[]): [string, number][] {
  const m = new Map<string, number>()
  for (const e of all) for (const t of e.tags) m.set(t, (m.get(t) ?? 0) + 1)
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}

export function toText(all: Entry[], fmtDate: (k: string) => string, moodName: (v: number) => string): string {
  return [...all]
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((e) => {
      const head = [fmtDate(e.date), e.mood ? moodName(e.mood) : '', e.tags.map((t) => '#' + t).join(' ')].filter(Boolean).join(' · ')
      return `${head}\n${e.text.trim()}`
    })
    .join('\n\n— — —\n\n')
}

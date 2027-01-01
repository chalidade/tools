// Weekly timetable logic: sorting, clash detection and a wallpaper layout.

export interface Entry {
  id: string
  /** 0 = Monday … 6 = Sunday. */
  day: number
  start: string
  end: string
  subject: string
  room: string
  teacher: string
}

export const toMin = (hhmm: string) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim())
  return m ? +m[1] * 60 + +m[2] : NaN
}

export const valid = (e: Entry) => e.subject.trim() !== '' && toMin(e.end) > toMin(e.start)

export function byDay(entries: Entry[], day: number) {
  return entries.filter((e) => e.day === day && valid(e)).sort((a, b) => toMin(a.start) - toMin(b.start) || toMin(a.end) - toMin(b.end))
}

/** Ids of entries that overlap another entry on the same day. */
export function clashes(entries: Entry[]): Set<string> {
  const out = new Set<string>()
  for (let d = 0; d < 7; d++) {
    const list = byDay(entries, d)
    for (let i = 0; i < list.length; i++)
      for (let j = i + 1; j < list.length; j++) {
        if (toMin(list[j].start) >= toMin(list[i].end)) break
        out.add(list[i].id)
        out.add(list[j].id)
      }
  }
  return out
}

/** Days that have at least one entry; Mon–Fri always shown. */
export function shownDays(entries: Entry[], weekend: boolean) {
  const days = [0, 1, 2, 3, 4]
  if (weekend) days.push(5, 6)
  else {
    if (entries.some((e) => e.day === 5 && valid(e))) days.push(5)
    if (entries.some((e) => e.day === 6 && valid(e))) days.push(6)
  }
  return days
}

export interface Theme {
  id: string
  name: [string, string]
  bg: string
  ink: string
  muted: string
  colors: string[]
}

export const THEMES: Theme[] = [
  { id: 'pastel', name: ['Pastel', 'Pastel'], bg: '#fdf8f3', ink: '#27272a', muted: '#71717a', colors: ['#fecaca', '#fed7aa', '#fef08a', '#bbf7d0', '#bae6fd', '#ddd6fe', '#fbcfe8'] },
  { id: 'gelap', name: ['Gelap', 'Dark'], bg: '#111113', ink: '#f4f4f5', muted: '#a1a1aa', colors: ['#7f1d1d', '#7c2d12', '#713f12', '#14532d', '#0c4a6e', '#4c1d95', '#831843'] },
  { id: 'cerah', name: ['Cerah', 'Vivid'], bg: '#ffffff', ink: '#111827', muted: '#4b5563', colors: ['#f87171', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#a78bfa', '#f472b6'] },
  { id: 'mono', name: ['Hitam putih', 'Mono'], bg: '#ffffff', ink: '#000000', muted: '#404040', colors: ['#e5e5e5', '#d4d4d4', '#f5f5f5', '#cfcfcf', '#ebebeb', '#dcdcdc', '#e0e0e0'] },
]

/** A stable colour index per subject name (case-insensitive). */
export function colorIndex(subject: string, n: number) {
  let h = 0
  for (const ch of subject.trim().toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h % n
}

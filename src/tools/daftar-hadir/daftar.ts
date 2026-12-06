// Logic for Daftar Hadir & Jadwal Piket: reading a list of names, the date
// columns of an attendance sheet and an even or shuffled duty roster.

/** Names from pasted text: one per line, "1." / "2)" numbering removed, blanks dropped. */
export function parseNames(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*\d+\s*[.)\-:]\s+/, '').trim())
    .filter(Boolean)
}

/** Splits one CSV line, honouring "quoted, fields". */
function csvCells(line: string, sep: string): string[] {
  const out: string[] = []
  let cur = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') {
        cur += '"'
        i++
      } else if (c === '"') quoted = false
      else cur += c
    } else if (c === '"') quoted = true
    else if (c === sep) {
      out.push(cur)
      cur = ''
    } else cur += c
  }
  out.push(cur)
  return out.map((s) => s.trim())
}

const HEADER = /^(no\.?|nomor|nama|name|names|daftar)$/i

/**
 * Names from a CSV file: the "nama"/"name" column if there is a header, else
 * the first column that is not a plain row number.
 */
export function namesFromCsv(text: string): string[] {
  const rows = text.split(/\r?\n/).filter((l) => l.trim())
  if (!rows.length) return []
  const sep = [';', '\t', ','].find((s) => rows[0].includes(s)) ?? ','
  const table = rows.map((r) => csvCells(r, sep))
  const head = table[0].map((h) => h.toLowerCase())
  let col = head.findIndex((h) => /^(nama|name)/.test(h))
  const hasHeader = col >= 0 || table[0].every((h) => !h || HEADER.test(h))
  if (col < 0) col = table[1]?.findIndex((c) => c && !/^\d+$/.test(c)) ?? 0
  if (col < 0) col = 0
  return table
    .slice(hasHeader ? 1 : 0)
    .map((r) => (r[col] ?? '').trim())
    .filter(Boolean)
}

const pad = (n: number) => String(n).padStart(2, '0')
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export type DateMode = 'daily' | 'weekly' | 'blank'

/**
 * The date columns of an attendance sheet. 'daily' skips Sundays (and
 * Saturdays too when `weekdaysOnly`), 'weekly' repeats the start date's weekday,
 * 'blank' gives empty columns to be written by hand (null entries).
 */
export function dateColumns(start: string, count: number, mode: DateMode, weekdaysOnly = true): (string | null)[] {
  const n = Math.max(0, Math.floor(count))
  if (mode === 'blank') return Array.from({ length: n }, () => null)
  const d = new Date(start + 'T00:00:00')
  if (isNaN(+d)) return Array.from({ length: n }, () => null)
  const out: string[] = []
  let guard = 0
  while (out.length < n && guard++ < 4000) {
    const wd = d.getDay()
    if (mode === 'weekly' || (weekdaysOnly ? wd !== 0 && wd !== 6 : wd !== 0)) out.push(iso(d))
    d.setDate(d.getDate() + (mode === 'weekly' ? 7 : 1))
  }
  return out
}

/** Small seeded generator so a shuffle can be repeated and changed with a button. */
export function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffle<T>(items: T[], seed: number): T[] {
  const a = items.slice()
  const r = rng(seed)
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export interface Shift {
  week: number
  /** 1 = Monday … 6 = Saturday, 0 = Sunday. */
  day: number
  names: string[]
}

/**
 * Hands the names out one after another over `weeks` weeks, `perDay` people on
 * each chosen weekday. Following the list round-robin keeps the load even (no
 * one has more than one shift more than anyone else) and, while perDay does
 * not exceed the names, nobody is on the same day twice. `random` shuffles the
 * order first.
 */
export function dutyRoster(names: string[], days: number[], weeks: number, perDay: number, random: boolean, seed = 1): Shift[] {
  if (!names.length || !days.length) return []
  const order = random ? shuffle(names, seed) : names
  const per = Math.max(1, Math.min(Math.floor(perDay) || 1, order.length))
  const sorted = [...days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
  const out: Shift[] = []
  let k = 0
  for (let w = 1; w <= Math.max(1, Math.floor(weeks)); w++) {
    for (const day of sorted) {
      const group: string[] = []
      for (let i = 0; i < per; i++) group.push(order[k++ % order.length])
      out.push({ week: w, day, names: group })
    }
  }
  return out
}

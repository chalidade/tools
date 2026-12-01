// Builds new file names from a pattern. Pure functions; no file is read here.

export interface RenameInput {
  /** Original file name, with extension. */
  name: string
  /** File modified time (ms). */
  modified: number
  /** Photo date from EXIF (ms), when the file has one. */
  taken?: number
}

export interface RenameOptions {
  pattern: string
  start: number
  step: number
  /** Minimum digits for {n}. */
  pad: number
  /** Keeps the original extension (lower-cased) when true. */
  keepExt: boolean
  caseMode: 'keep' | 'lower' | 'upper'
}

const p2 = (n: number) => String(n).padStart(2, '0')
const ymd = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
const hms = (d: Date) => `${p2(d.getHours())}-${p2(d.getMinutes())}-${p2(d.getSeconds())}`

/** Characters Windows, macOS and Android refuse in a file name. */
export function cleanName(s: string) {
  const noCtl = [...s].map((c) => (c.charCodeAt(0) < 32 ? '-' : c)).join('')
  return noCtl.replace(/[\\/:*?"<>|]/g, '-').replace(/^\.+/, '').trim()
}

export function splitName(name: string): [string, string] {
  const i = name.lastIndexOf('.')
  return i > 0 ? [name.slice(0, i), name.slice(i)] : [name, '']
}

/**
 * Tokens: {n} running number, {name} original name, {date} file date,
 * {time} file time, {photo} photo date (falls back to the file date),
 * {photo-time}. Anything else is kept as typed.
 */
export function newName(f: RenameInput, index: number, o: RenameOptions): string {
  const [base, ext] = splitName(f.name)
  const file = new Date(f.modified)
  const photo = new Date(f.taken ?? f.modified)
  const num = String(Math.max(0, o.start + index * o.step)).padStart(o.pad, '0')
  let out = o.pattern
    .replace(/\{n\}/gi, num)
    .replace(/\{name\}/gi, base)
    .replace(/\{photo-time\}/gi, hms(photo))
    .replace(/\{photo\}/gi, ymd(photo))
    .replace(/\{date\}/gi, ymd(file))
    .replace(/\{time\}/gi, hms(file))
  out = cleanName(out) || 'file'
  if (o.caseMode === 'lower') out = out.toLowerCase()
  if (o.caseMode === 'upper') out = out.toUpperCase()
  return out + (o.keepExt ? ext.toLowerCase() : '')
}

/** Names for all files; a repeat gets " (2)", " (3)" so nothing overwrites another inside the ZIP. */
export function renameAll(files: RenameInput[], o: RenameOptions): string[] {
  const seen = new Map<string, number>()
  return files.map((f, i) => {
    const name = newName(f, i, o)
    const key = name.toLowerCase()
    const n = (seen.get(key) ?? 0) + 1
    seen.set(key, n)
    if (n === 1) return name
    const [base, ext] = splitName(name)
    return `${base} (${n})${ext}`
  })
}

/** Reads "2024:05:17 14:03:09" (EXIF) as local time. */
export function parseExifDate(s: string | undefined): number | undefined {
  const m = s?.match(/^(\d{4})[:-](\d{2})[:-](\d{2})[ T](\d{2}):(\d{2}):(\d{2})/)
  if (!m) return undefined
  const t = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime()
  return Number.isFinite(t) && +m[1] > 1970 ? t : undefined
}

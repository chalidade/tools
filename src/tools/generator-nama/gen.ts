import { BIZ_POST, BIZ_PRE, NAMES, TEAM_ADJ, TEAM_NOUN, type Gender, type Name, type Origin } from './names'

export const syllables = (word: string): number => {
  const m = word.toLowerCase().match(/[aiueo]+/g) // satu kelompok vokal ≈ satu suku kata
  return m ? m.length : 1
}

export interface Filter {
  gender: Gender | 'any'
  origin: Origin | 'any'
  letter: string
  syl: 0 | 1 | 2 | 3
}

export function filterNames(f: Filter, list: Name[] = NAMES): Name[] {
  const l = f.letter.trim().toLowerCase()
  return list.filter(
    (n) =>
      (f.gender === 'any' || n.gender === f.gender || n.gender === 'U') &&
      (f.origin === 'any' || n.origin === f.origin) &&
      (!l || n.name.toLowerCase().startsWith(l)) &&
      (f.syl === 0 || (f.syl === 3 ? syllables(n.name) >= 3 : syllables(n.name) === f.syl)),
  )
}

type Rand = (n: number) => number
const pick = <T,>(a: T[], r: Rand): T => a[r(a.length)]
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

/** Rangkai 2–3 kata dari daftar (tanpa kata ganda). */
export function combine(pool: Name[], words: 2 | 3, r: Rand): string {
  if (!pool.length) return ''
  const out: string[] = []
  let guard = 0
  while (out.length < Math.min(words, pool.length) && guard++ < 50) {
    const n = pick(pool, r).name
    if (!out.includes(n)) out.push(n)
  }
  return out.join(' ')
}

export function teamName(keyword: string, r: Rand): string {
  const k = keyword.trim()
  const adj = pick(TEAM_ADJ, r)
  const noun = pick(TEAM_NOUN, r)
  switch (r(4)) {
    case 0: return k ? `${k} ${noun}` : `${adj} ${noun}`
    case 1: return k ? `${noun} ${k}` : `${noun} ${adj}`
    case 2: return k ? `${adj} ${k}` : `${adj} ${pick(TEAM_ADJ, r)}`
    default: return k ? `Tim ${k} ${adj}` : `Tim ${adj}`
  }
}

export function username(keyword: string, r: Rand): string {
  const k = slug(keyword) || slug(pick(TEAM_ADJ, r))
  const tail = [() => String(r(900) + 100), () => `_${slug(pick(TEAM_NOUN, r))}`, () => `.${slug(pick(NAMES, r).name)}`, () => `_${new Date().getFullYear() % 100}`, () => 'ku']
  return `${r(3) === 0 ? 'the' : ''}${k}${pick(tail, r)()}`.replace(/^the_/, 'the')
}

export function bizName(keyword: string, r: Rand): string {
  const k = keyword.trim()
  const pre = pick(BIZ_PRE, r)
  const post = pick(BIZ_POST, r)
  switch (r(4)) {
    case 0: return k ? `${k} ${post}` : `${pre} ${post}`
    case 1: return k ? `${pre} ${k}` : `${pre} ${pick(BIZ_PRE, r)}`
    case 2: return k ? `${k} ${pre} ${post}` : `${pre} ${post} Mandiri`
    default: return k ? `Toko ${k} ${post}` : `Toko ${pre}`
  }
}

// Kurikulum Merdeka report-card descriptions: for each student, the
// learning objective (TP) with the highest score is named as mastered and
// the lowest — below the passing criterion (KKTP) — as needing help, the
// two-sentence pattern of the Kemendikbudristek rapor guidance.

export interface Opts {
  /** Passing score. */
  kktp: number
  /** Score at or above which mastery is called "sangat baik". */
  high: number
  /** Start with the student's name. */
  prefix: boolean
  lang: 'id' | 'en'
}

/** Into the middle of a sentence: small first letter (not for "IPA …"), no full stop. */
const lower = (s: string) => (/^\p{Lu}\p{Lu}/u.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1)).replace(/[.。]\s*$/, '')

/** Two sentences for one student; `scores` follow the order of `tps`, NaN for none. */
export function describe(name: string, tps: string[], scores: number[], o: Opts): string {
  const pairs = tps.map((tp, i) => ({ tp, v: scores[i] })).filter((p) => Number.isFinite(p.v))
  if (!pairs.length) return ''
  const max = Math.max(...pairs.map((p) => p.v))
  const min = Math.min(...pairs.map((p) => p.v))
  const top = pairs.filter((p) => p.v === max).slice(0, 2)
  const bottom = pairs.filter((p) => p.v === min && p.v !== max).slice(0, 2)
  const join = (xs: { tp: string }[]) => xs.map((x) => lower(x.tp)).join(o.lang === 'en' ? ' and ' : ' dan ')
  const who = o.prefix ? (o.lang === 'en' ? `${name} ` : `Ananda ${name} `) : ''
  if (o.lang === 'en') {
    const good = max >= o.high ? 'very good' : max >= o.kktp ? 'good' : 'developing'
    let s = `${who}${who ? 'shows' : 'Shows'} ${good} mastery in ${join(top)}.`
    if (bottom.length) s += min < o.kktp ? ` Needs support in ${join(bottom)}.` : ` Could improve further in ${join(bottom)}.`
    return s
  }
  const good = max >= o.high ? 'sangat baik' : max >= o.kktp ? 'baik' : 'cukup'
  let s = `${who}${who ? 'menunjukkan' : 'Menunjukkan'} penguasaan yang ${good} dalam ${join(top)}.`
  if (bottom.length) s += min < o.kktp ? ` Perlu bimbingan dalam ${join(bottom)}.` : ` Perlu ditingkatkan dalam ${join(bottom)}.`
  return s
}

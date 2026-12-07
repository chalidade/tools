// Question generators for each subtest. Every question is made fresh from a
// rule (or drawn from our own bank) and comes with an explanation. Text is
// built with tr() when the session starts, so it follows the UI language.

import { getLang, tr } from '@/lib/i18n'
import { ANALOGY, ANTONYM, SYLLO_TERMS, SYNONYM } from './bank'

export type SubtestId = 'deret-angka' | 'deret-huruf' | 'sinonim' | 'antonim' | 'analogi' | 'silogisme' | 'hitung' | 'pola'

export interface Figure {
  /** Shape drawn in each frame. */
  shape: 'arrow' | 'flag' | 'ell'
  /** Degrees. */
  rotation: number
  dots: number
}

export interface Question {
  prompt: string
  /** For the figure subtest: the frames shown in the question, and each option as a figure. */
  frames?: Figure[]
  figures?: Figure[]
  options: string[]
  answer: number
  why: string
}

export const SUBTESTS: { id: SubtestId; name: readonly [string, string] }[] = [
  { id: 'deret-angka', name: ['Deret angka', 'Number series'] },
  { id: 'deret-huruf', name: ['Deret huruf', 'Letter series'] },
  { id: 'sinonim', name: ['Sinonim (padanan kata)', 'Synonyms'] },
  { id: 'antonim', name: ['Antonim (lawan kata)', 'Antonyms'] },
  { id: 'analogi', name: ['Analogi', 'Analogies'] },
  { id: 'silogisme', name: ['Silogisme (penarikan kesimpulan)', 'Syllogisms'] },
  { id: 'hitung', name: ['Hitung cepat', 'Quick arithmetic'] },
  { id: 'pola', name: ['Pola gambar', 'Figure patterns'] },
]

const rand = (n: number) => {
  const r = new Uint32Array(1)
  crypto.getRandomValues(r)
  return r[0] % n
}
const between = (lo: number, hi: number) => lo + rand(hi - lo + 1)
const pick = <T,>(a: readonly T[]) => a[rand(a.length)]
function shuffle<T>(a: T[]): T[] {
  const out = [...a]
  for (let i = out.length - 1; i > 0; i--) {
    const j = rand(i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Puts the right answer among the wrong ones (deduplicated) in random order. */
function choices(right: string, wrong: string[], why: string, prompt: string, extra: Partial<Question> = {}): Question {
  const uniq = [...new Set(wrong.filter((w) => w !== right))].slice(0, 4)
  const options = shuffle([right, ...uniq])
  return { prompt, options, answer: options.indexOf(right), why, ...extra }
}

/** Wrong numeric options near the right one. */
function near(n: number, spread: number) {
  const out = new Set<number>()
  while (out.size < 4) {
    const d = between(-spread, spread)
    if (d) out.add(n + d)
  }
  return [...out].map(String)
}

function numberSeries(): Question {
  const kind = rand(5)
  let seq: number[] = []
  let next = 0
  let why = ''
  if (kind === 0) {
    const a = between(2, 30)
    const d = between(2, 12) * (rand(4) ? 1 : -1)
    seq = Array.from({ length: 5 }, (_, i) => a + i * d)
    next = a + 5 * d
    why = tr(`Setiap suku ${d > 0 ? 'ditambah' : 'dikurangi'} ${Math.abs(d)}.`, `Each term ${d > 0 ? 'adds' : 'subtracts'} ${Math.abs(d)}.`)
  } else if (kind === 1) {
    const a = between(1, 5)
    const r = between(2, 3)
    seq = Array.from({ length: 5 }, (_, i) => a * r ** i)
    next = a * r ** 5
    why = tr(`Setiap suku dikali ${r}.`, `Each term is multiplied by ${r}.`)
  } else if (kind === 2) {
    // Differences grow by a fixed step: +2, +4, +6, …
    const a = between(1, 20)
    const d0 = between(1, 5)
    const step = between(1, 3)
    seq = [a]
    for (let i = 0; i < 5; i++) seq.push(seq[i] + d0 + i * step)
    next = seq.pop()!
    why = tr(`Selisihnya bertambah ${step}: +${d0}, +${d0 + step}, +${d0 + 2 * step}, …`, `The gap grows by ${step}: +${d0}, +${d0 + step}, +${d0 + 2 * step}, …`)
  } else if (kind === 3) {
    // Two interleaved series.
    const a = between(1, 20)
    const b = between(20, 60)
    const da = between(2, 6)
    const db = between(2, 6)
    seq = [a, b, a + da, b - db, a + 2 * da, b - 2 * db]
    next = a + 3 * da
    why = tr(`Dua deret berselang: ${a}, ${a + da}, ${a + 2 * da} (+${da}) dan ${b}, ${b - db}, ${b - 2 * db} (−${db}).`, `Two interleaved series: ${a}, ${a + da}, ${a + 2 * da} (+${da}) and ${b}, ${b - db}, ${b - 2 * db} (−${db}).`)
  } else {
    const a = between(1, 5)
    const b = between(1, 6)
    seq = [a, b]
    for (let i = 2; i < 6; i++) seq.push(seq[i - 1] + seq[i - 2])
    next = seq[4] + seq[5]
    seq = seq.slice(0, 6)
    why = tr('Setiap suku adalah jumlah dua suku sebelumnya.', 'Each term is the sum of the two before it.')
  }
  return choices(String(next), near(next, Math.max(3, Math.round(Math.abs(next) * 0.15))), why, `${seq.join(', ')}, …?`)
}

const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const letter = (i: number) => A[((i % 26) + 26) % 26]

function letterSeries(): Question {
  const kind = rand(3)
  let shown: string[] = []
  let next = ''
  let why = ''
  if (kind === 0) {
    const s = rand(10)
    const d = between(1, 4)
    shown = Array.from({ length: 5 }, (_, i) => letter(s + i * d))
    next = letter(s + 5 * d)
    why = tr(`Setiap huruf maju ${d} langkah dalam abjad.`, `Each letter moves ${d} steps along the alphabet.`)
  } else if (kind === 1) {
    const s = rand(8)
    // +1, +2, +3, …
    let i = s
    shown = []
    for (let k = 1; k <= 5; k++) {
      shown.push(letter(i))
      i += k
    }
    next = letter(i)
    why = tr('Lompatannya bertambah satu: +1, +2, +3, +4, +5.', 'The jump grows by one: +1, +2, +3, +4, +5.')
  } else {
    const a = rand(6)
    const b = 25 - rand(6)
    shown = [letter(a), letter(b), letter(a + 1), letter(b - 1), letter(a + 2), letter(b - 2)]
    next = letter(a + 3)
    why = tr('Dua deret berselang: dari depan maju satu, dari belakang mundur satu.', 'Two interleaved series: one moves forward from the start, one back from the end.')
  }
  const idx = A.indexOf(next)
  const wrong = [-2, -1, 1, 2, 3].map((d) => letter(idx + d))
  return choices(next, shuffle(wrong).slice(0, 4), why, `${shown.join(', ')}, …?`)
}

function wordQuestion(kind: 'sinonim' | 'antonim', used: Set<string>): Question {
  const bank = (kind === 'sinonim' ? SYNONYM : ANTONYM)[getLang() === 'en' ? 'en' : 'id']
  const fresh = bank.filter((w) => !used.has(w[0]))
  const [word, right, ...wrong] = pick(fresh.length ? fresh : bank)
  used.add(word)
  const prompt =
    kind === 'sinonim' ? tr(`Padanan kata "${word}" adalah …`, `"${word}" means the same as …`) : tr(`Lawan kata "${word}" adalah …`, `The opposite of "${word}" is …`)
  const why = kind === 'sinonim' ? tr(`"${word}" berarti ${right.toLowerCase()}.`, `"${word}" means ${right.toLowerCase()}.`) : tr(`Lawan "${word}" adalah ${right.toLowerCase()}.`, `The opposite of "${word}" is ${right.toLowerCase()}.`)
  return choices(right, wrong, why, prompt)
}

function analogy(used: Set<string>): Question {
  const bank = ANALOGY[getLang() === 'en' ? 'en' : 'id']
  const fresh = bank.filter((w) => !used.has(w[0]))
  const [a, b, c, right, w1, w2, w3, why] = pick(fresh.length ? fresh : bank)
  used.add(a)
  return choices(right, [w1, w2, w3], why, `${a} : ${b} = ${c} : …`)
}

function syllogism(): Question {
  const terms = shuffle(SYLLO_TERMS[getLang() === 'en' ? 'en' : 'id']).slice(0, 3)
  const [x, y, z] = terms
  const none = tr('Tidak dapat disimpulkan', 'No valid conclusion')
  const kind = rand(5)
  if (kind === 0)
    return choices(
      tr(`Semua ${x} adalah ${z}.`, `All ${x} are ${z}.`),
      [tr(`Semua ${z} adalah ${x}.`, `All ${z} are ${x}.`), tr(`Sebagian ${x} bukan ${z}.`, `Some ${x} are not ${z}.`), none],
      tr('Jika semua X adalah Y dan semua Y adalah Z, maka semua X adalah Z.', 'If all X are Y and all Y are Z, then all X are Z.'),
      tr(`Semua ${x} adalah ${y}. Semua ${y} adalah ${z}. Kesimpulan:`, `All ${x} are ${y}. All ${y} are ${z}. Therefore:`),
    )
  if (kind === 1)
    return choices(
      tr(`Sebagian ${z} adalah ${y}.`, `Some ${z} are ${y}.`),
      [tr(`Semua ${z} adalah ${y}.`, `All ${z} are ${y}.`), tr(`Semua ${y} adalah ${z}.`, `All ${y} are ${z}.`), none],
      tr('Sebagian Z adalah X, dan semua X adalah Y, jadi Z yang termasuk X itu juga Y.', 'Some Z are X, and every X is Y, so those Z are Y too.'),
      tr(`Semua ${x} adalah ${y}. Sebagian ${z} adalah ${x}. Kesimpulan:`, `All ${x} are ${y}. Some ${z} are ${x}. Therefore:`),
    )
  if (kind === 2)
    return choices(
      tr(`Tidak ada ${z} yang ${y}.`, `No ${z} are ${y}.`),
      [tr(`Sebagian ${z} adalah ${y}.`, `Some ${z} are ${y}.`), tr(`Semua ${y} adalah ${z}.`, `All ${y} are ${z}.`), none],
      tr('Tidak ada X yang Y; semua Z adalah X, jadi tidak ada Z yang Y.', 'No X is Y; every Z is an X, so no Z is Y.'),
      tr(`Tidak ada ${x} yang ${y}. Semua ${z} adalah ${x}. Kesimpulan:`, `No ${x} are ${y}. All ${z} are ${x}. Therefore:`),
    )
  if (kind === 3) {
    const name = pick(['Rina', 'Doni', 'Sari', 'Bayu', 'Maya'])
    return choices(
      tr(`${name} adalah ${y}.`, `${name} is one of the ${y}.`),
      [tr(`${name} bukan ${y}.`, `${name} is not one of the ${y}.`), tr(`Semua ${y} adalah ${name}.`, `All ${y} are ${name}.`), none],
      tr('Jika semua X adalah Y dan seseorang termasuk X, ia juga Y.', 'If all X are Y and someone is an X, they are a Y.'),
      tr(`Semua ${x} adalah ${y}. ${name} adalah ${x}. Kesimpulan:`, `All ${x} are ${y}. ${name} is one of the ${x}. Therefore:`),
    )
  }
  return choices(
    none,
    [tr(`Sebagian ${x} adalah ${z}.`, `Some ${x} are ${z}.`), tr(`Tidak ada ${x} yang ${z}.`, `No ${x} are ${z}.`), tr(`Semua ${x} adalah ${z}.`, `All ${x} are ${z}.`)],
    tr('Dua pernyataan "sebagian" tidak menghasilkan kesimpulan pasti: bagian yang tumpang tindih bisa berbeda.', 'Two "some" statements give no certain conclusion: the overlapping parts may differ.'),
    tr(`Sebagian ${x} adalah ${y}. Sebagian ${y} adalah ${z}. Kesimpulan:`, `Some ${x} are ${y}. Some ${y} are ${z}. Therefore:`),
  )
}

function arithmetic(): Question {
  const kind = rand(5)
  if (kind === 0) {
    const a = between(12, 99)
    const b = between(3, 9)
    return choices(String(a * b), near(a * b, 12), `${a} × ${b} = ${a * b}`, `${a} × ${b} = …`)
  }
  if (kind === 1) {
    const p = pick([5, 10, 15, 20, 25, 30, 40, 75])
    const n = between(2, 30) * 20
    const v = (p * n) / 100
    return choices(String(v), near(v, Math.max(4, Math.round(v * 0.2))), tr(`${p}% × ${n} = ${p}/100 × ${n} = ${v}`, `${p}% × ${n} = ${p}/100 × ${n} = ${v}`), tr(`${p}% dari ${n} = …`, `${p}% of ${n} = …`))
  }
  if (kind === 2) {
    const b = between(3, 12)
    const q = between(12, 60)
    return choices(String(q), near(q, 6), `${b * q} ÷ ${b} = ${q}`, `${b * q} ÷ ${b} = …`)
  }
  if (kind === 3) {
    const a = between(120, 900)
    const b = between(45, 400)
    const c = between(10, 99)
    const v = a + b - c
    return choices(String(v), near(v, 20), `${a} + ${b} = ${a + b}; ${a + b} − ${c} = ${v}`, `${a} + ${b} − ${c} = …`)
  }
  const d = pick([2, 4, 5, 8])
  const n = between(1, d - 1)
  const whole = between(2, 9) * d
  const v = (whole * n) / d
  return choices(String(v), near(v, 5), `${n}/${d} × ${whole} = ${v}`, `${n}/${d} × ${whole} = …`)
}

/** A figure series: the shape turns by a fixed angle and gains (or keeps) dots each frame. */
function figures(): Question {
  const shape = pick(['arrow', 'flag', 'ell'] as const)
  const turn = pick([45, 90, -45, -90])
  const dotStep = pick([0, 1])
  const r0 = pick([0, 45, 90, 180])
  const d0 = between(1, 2)
  const frames = Array.from({ length: 4 }, (_, i) => ({ shape, rotation: r0 + i * turn, dots: d0 + i * dotStep }))
  const right: Figure = { shape, rotation: r0 + 4 * turn, dots: d0 + 4 * dotStep }
  const wrong: Figure[] = [
    { ...right, rotation: right.rotation + 90 },
    { ...right, rotation: right.rotation - turn },
    { ...right, dots: right.dots + 1 },
    { ...right, rotation: right.rotation + 180, dots: Math.max(1, right.dots - 1) },
  ]
  const key = (f: Figure) => `${((f.rotation % 360) + 360) % 360}:${f.dots}`
  const seen = new Set([key(right)])
  const opts = [right, ...wrong.filter((f) => !seen.has(key(f)) && (seen.add(key(f)), true))].slice(0, 4)
  const order = shuffle(opts.map((_, i) => i))
  const figs = order.map((i) => opts[i])
  const answer = order.indexOf(0)
  const dir = turn > 0 ? tr('searah jarum jam', 'clockwise') : tr('berlawanan jarum jam', 'anticlockwise')
  const why = tr(
    `Gambar berputar ${Math.abs(turn)}° ${dir} setiap langkah${dotStep ? ' dan titiknya bertambah satu' : ', jumlah titik tetap'}.`,
    `The figure turns ${Math.abs(turn)}° ${dir} each step${dotStep ? ' and gains one dot' : ', with the same number of dots'}.`,
  )
  return { prompt: tr('Gambar mana yang melanjutkan pola?', 'Which figure comes next?'), frames, figures: figs, options: figs.map((_, i) => String.fromCharCode(65 + i)), answer, why }
}

/** `n` fresh questions for one subtest. */
export function makeQuestions(id: SubtestId, n: number): Question[] {
  const used = new Set<string>()
  return Array.from({ length: n }, () => {
    switch (id) {
      case 'deret-angka':
        return numberSeries()
      case 'deret-huruf':
        return letterSeries()
      case 'sinonim':
      case 'antonim':
        return wordQuestion(id, used)
      case 'analogi':
        return analogy(used)
      case 'silogisme':
        return syllogism()
      case 'hitung':
        return arithmetic()
      case 'pola':
        return figures()
    }
  })
}

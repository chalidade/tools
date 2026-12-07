import { tr } from '@/lib/i18n'
import { ANALOGI, ANTONIM, SINONIM } from './bank'

export type Kind = 'deret-angka' | 'deret-huruf' | 'sinonim' | 'antonim' | 'analogi' | 'silogisme' | 'hitung' | 'pola'
export const KINDS: Kind[] = ['deret-angka', 'deret-huruf', 'sinonim', 'antonim', 'analogi', 'silogisme', 'hitung', 'pola']

export type Fig = { t: 'arrow'; rot: number } | { t: 'dots'; n: number } | { t: 'poly'; sides: number }

export interface Question {
  kind: Kind
  prompt: string
  /** A line shown big under the prompt, e.g. the series. */
  stem?: string
  /** Pattern questions: the figures shown, and the options as figures. */
  shown?: Fig[]
  figOptions?: Fig[]
  options: string[]
  correct: number
  explain: string
}

type Rng = () => number
const pick = <T,>(a: readonly T[], r: Rng): T => a[Math.floor(r() * a.length)]
const int = (lo: number, hi: number, r: Rng) => lo + Math.floor(r() * (hi - lo + 1))

export function shuffle<T>(a: readonly T[], r: Rng = Math.random): T[] {
  const x = a.slice()
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[x[i], x[j]] = [x[j], x[i]]
  }
  return x
}

/** Put the right answer among the wrong ones at a random place. */
function arrange(right: string, wrong: string[], r: Rng): { options: string[]; correct: number } {
  const options = shuffle([right, ...wrong], r)
  return { options, correct: options.indexOf(right) }
}

/** Four distinct wrong numbers near the answer. */
function nearNumbers(ans: number, r: Rng, spread = 1): number[] {
  const set = new Set<number>()
  const base = Math.max(2, Math.round(Math.abs(ans) * 0.1 * spread))
  let guard = 0
  while (set.size < 4 && guard++ < 200) {
    const off = int(1, Math.max(4, base * 3), r) * (r() < 0.5 ? -1 : 1)
    if (ans + off !== ans) set.add(ans + off)
  }
  let k = 1
  while (set.size < 4) set.add(ans + 100 * k++)
  return [...set]
}

function numberSeries(r: Rng): Question {
  const type = int(0, 5, r)
  let seq: number[] = []
  let rule = ''
  if (type === 0) {
    const a = int(1, 30, r)
    const d = int(2, 9, r) * (r() < 0.25 ? -1 : 1)
    seq = Array.from({ length: 7 }, (_, i) => a + i * d)
    if (d < 0) seq = seq.map((x) => x + 60)
    rule = tr(`Setiap suku ${d > 0 ? 'bertambah' : 'berkurang'} ${Math.abs(d)}.`, `Each term ${d > 0 ? 'increases' : 'decreases'} by ${Math.abs(d)}.`)
  } else if (type === 1) {
    const a = int(1, 4, r)
    const m = pick([2, 3], r)
    seq = Array.from({ length: 7 }, (_, i) => a * m ** i)
    rule = tr(`Setiap suku dikali ${m}.`, `Each term is multiplied by ${m}.`)
  } else if (type === 2) {
    const a = int(1, 10, r)
    const d0 = int(1, 3, r)
    const k = int(1, 2, r)
    seq = [a]
    for (let i = 0; i < 6; i++) seq.push(seq[i] + d0 + i * k)
    rule = tr(`Selisih antar suku naik: +${d0}, +${d0 + k}, +${d0 + 2 * k}, …`, `The gaps grow: +${d0}, +${d0 + k}, +${d0 + 2 * k}, …`)
  } else if (type === 3) {
    const a = int(1, 20, r)
    const b = int(30, 60, r)
    const d1 = int(2, 6, r)
    const d2 = int(2, 6, r)
    seq = Array.from({ length: 7 }, (_, i) => (i % 2 === 0 ? a + (i / 2) * d1 : b - ((i - 1) / 2) * d2))
    rule = tr(`Dua deret berselang-seling: suku ke-1, 3, 5, … bertambah ${d1}; suku ke-2, 4, 6, … berkurang ${d2}.`, `Two interleaved series: terms 1, 3, 5, … add ${d1}; terms 2, 4, 6, … subtract ${d2}.`)
  } else if (type === 4) {
    const c = int(0, 5, r)
    const s = int(1, 5, r)
    seq = Array.from({ length: 7 }, (_, i) => (s + i) ** 2 + c)
    rule = tr(`Kuadrat bilangan berurutan (${s}², ${s + 1}², …)${c ? ` ditambah ${c}` : ''}.`, `Squares of consecutive numbers (${s}², ${s + 1}², …)${c ? ` plus ${c}` : ''}.`)
  } else {
    const m = pick([2, 3], r)
    const c = int(1, 4, r) * (r() < 0.5 ? 1 : -1)
    const a = int(2, 5, r)
    seq = [a]
    for (let i = 0; i < 6; i++) seq.push(seq[i] * m + c)
    rule = tr(`Setiap suku dikali ${m} lalu ${c > 0 ? 'ditambah' : 'dikurangi'} ${Math.abs(c)}.`, `Each term is multiplied by ${m} and then ${c > 0 ? 'increased' : 'decreased'} by ${Math.abs(c)}.`)
  }
  const shown = seq.slice(0, 6)
  const ans = seq[6]
  const { options, correct } = arrange(String(ans), nearNumbers(ans, r).map(String), r)
  return { kind: 'deret-angka', prompt: tr('Lanjutkan deret angka berikut.', 'Continue the number series.'), stem: `${shown.join(', ')}, …`, options, correct, explain: `${rule} ${tr('Jawaban', 'Answer')}: ${ans}.` }
}

const letter = (n: number) => String.fromCharCode(65 + (((n % 26) + 26) % 26))

function letterSeries(r: Rng): Question {
  const type = int(0, 2, r)
  let nums: number[] = []
  let rule = ''
  if (type === 0) {
    const a = int(0, 8, r)
    const d = int(1, 3, r)
    nums = Array.from({ length: 7 }, (_, i) => a + i * d)
    rule = tr(`Setiap huruf maju ${d} huruf dalam abjad.`, `Each letter moves ${d} forward in the alphabet.`)
  } else if (type === 1) {
    const a = int(0, 6, r)
    const b = int(14, 22, r)
    const d1 = int(1, 3, r)
    const d2 = int(1, 3, r)
    nums = Array.from({ length: 7 }, (_, i) => (i % 2 === 0 ? a + (i / 2) * d1 : b - ((i - 1) / 2) * d2))
    rule = tr(`Dua deret berselang-seling: huruf ke-1, 3, 5, … maju ${d1}; huruf ke-2, 4, 6, … mundur ${d2}.`, `Two interleaved series: letters 1, 3, 5, … move ${d1} forward; letters 2, 4, 6, … move ${d2} back.`)
  } else {
    const a = int(0, 4, r)
    nums = Array.from({ length: 7 }, (_, i) => a + (i * (i + 1)) / 2)
    rule = tr('Lompatan membesar: +1, +2, +3, +4, …', 'The jumps grow: +1, +2, +3, +4, …')
  }
  const ans = letter(nums[6])
  const shown = nums.slice(0, 6).map(letter)
  const wrong = new Set<string>()
  let k = 1
  while (wrong.size < 4) {
    for (const off of [k, -k]) if (wrong.size < 4 && letter(nums[6] + off) !== ans) wrong.add(letter(nums[6] + off))
    k++
  }
  const { options, correct } = arrange(ans, [...wrong], r)
  return { kind: 'deret-huruf', prompt: tr('Lanjutkan deret huruf berikut (A–Z).', 'Continue the letter series (A–Z).'), stem: `${shown.join(', ')}, …`, options, correct, explain: `${rule} ${tr('Jawaban', 'Answer')}: ${ans}.` }
}

function wordPair(kind: 'sinonim' | 'antonim', r: Rng): Question {
  const row = pick(kind === 'sinonim' ? SINONIM : ANTONIM, r)
  const { options, correct } = arrange(row[1], row.slice(2), r)
  const q =
    kind === 'sinonim'
      ? tr(`Persamaan kata (sinonim) dari “${row[0]}” adalah …`, `The synonym of the Indonesian word “${row[0]}” is …`)
      : tr(`Lawan kata (antonim) dari “${row[0]}” adalah …`, `The antonym of the Indonesian word “${row[0]}” is …`)
  const explain =
    kind === 'sinonim'
      ? tr(`“${row[0]}” berarti ${row[1]}.`, `“${row[0]}” means ${row[1]}.`)
      : tr(`“${row[0]}” berlawanan makna dengan “${row[1]}”.`, `“${row[0]}” is the opposite of “${row[1]}”.`)
  return { kind, prompt: q, options, correct, explain }
}

function analogy(r: Rng): Question {
  const [a, b, c, d, w1, w2, w3, w4, rel] = pick(ANALOGI, r)
  const { options, correct } = arrange(d, [w1, w2, w3, w4], r)
  return {
    kind: 'analogi',
    prompt: tr('Pilih padanan yang melengkapi analogi ini.', 'Pick the option that completes the analogy.'),
    stem: `${a} : ${b} = ${c} : …`,
    options,
    correct,
    explain: tr(`Hubungan ${a} dengan ${b} adalah ${rel}; hubungan yang sama berlaku untuk ${c} dengan ${d}.`, `${a} is to ${b} as ${c} is to ${d}: the relation is “${rel}” (Indonesian words).`),
  }
}

const NOUNS = ['tuka', 'mela', 'robi', 'sana', 'pelu', 'kimo', 'vata', 'dori', 'lenu', 'bako', 'sira', 'gemo']

function syllogism(r: Rng): Question {
  const [a, b, c] = shuffle(NOUNS, r)
  const T = int(0, 6, r)
  const all = (x: string, y: string) => tr(`Semua ${x} adalah ${y}.`, `All ${x} are ${y}.`)
  const some = (x: string, y: string) => tr(`Sebagian ${x} adalah ${y}.`, `Some ${x} are ${y}.`)
  const none = (x: string, y: string) => tr(`Tidak ada ${x} yang ${y}.`, `No ${x} are ${y}.`)
  // right: 0 = follows, 1 = cannot follow (false), 2 = undetermined
  const cases: { p: string[]; c: string; v: 0 | 1 | 2; why: string }[] = [
    { p: [all(a, b), all(b, c)], c: all(a, c), v: 0, why: tr(`Semua ${a} ada di dalam ${b}, dan semua ${b} ada di dalam ${c}, jadi semua ${a} ada di dalam ${c}.`, `Every ${a} is inside ${b}, and every ${b} is inside ${c}, so every ${a} is inside ${c}.`) },
    { p: [all(a, b), all(b, c)], c: all(c, a), v: 2, why: tr(`${c} bisa lebih luas dari ${b}, jadi belum tentu semua ${c} adalah ${a}.`, `${c} can be wider than ${b}, so not every ${c} has to be ${a}.`) },
    { p: [all(a, b), none(b, c)], c: none(a, c), v: 0, why: tr(`${a} ada di dalam ${b}, dan ${b} tidak bersinggungan dengan ${c}.`, `${a} lies inside ${b}, and ${b} does not touch ${c}.`) },
    { p: [all(a, b), none(b, c)], c: some(a, c), v: 1, why: tr(`${a} ada di dalam ${b}, sedangkan tidak ada ${b} yang ${c}; jadi pernyataan itu pasti salah.`, `${a} lies inside ${b} and no ${b} is ${c}, so the statement is certainly false.`) },
    { p: [all(a, b), some(c, a)], c: some(c, b), v: 0, why: tr(`Sebagian ${c} adalah ${a}, dan semua ${a} adalah ${b}; jadi sebagian ${c} adalah ${b}.`, `Some ${c} are ${a}, and all ${a} are ${b}, so some ${c} are ${b}.`) },
    { p: [all(a, b), some(b, c)], c: some(a, c), v: 2, why: tr(`${c} yang beririsan dengan ${b} bisa saja berada di luar ${a}.`, `The ${c} that overlap ${b} may sit outside ${a}.`) },
    { p: [some(a, b), all(b, c)], c: some(a, c), v: 0, why: tr(`Sebagian ${a} adalah ${b}, dan semua ${b} adalah ${c}; jadi sebagian ${a} adalah ${c}.`, `Some ${a} are ${b}, and all ${b} are ${c}, so some ${a} are ${c}.`) },
  ]
  const k = cases[T]
  const options = [tr('Pasti benar', 'Certainly true'), tr('Pasti salah', 'Certainly false'), tr('Tidak dapat ditentukan', 'Cannot be determined')]
  return {
    kind: 'silogisme',
    prompt: `${k.p.join(' ')} ${tr('Kesimpulan:', 'Conclusion:')}`,
    stem: k.c,
    options,
    correct: k.v,
    explain: `${k.why} ${tr('Kata-katanya karangan, jadi jawab hanya dari logika, bukan pengetahuan umum.', 'The words are made up, so answer from logic alone, not general knowledge.')}`,
  }
}

function quickMath(r: Rng): Question {
  const type = int(0, 4, r)
  let expr = ''
  let ans = 0
  if (type === 0) {
    const a = int(12, 49, r), b = int(3, 9, r), c = int(10, 90, r)
    expr = `${a} × ${b} + ${c}`
    ans = a * b + c
  } else if (type === 1) {
    const a = int(11, 60, r), b = int(11, 60, r), c = int(2, 6, r)
    expr = `(${a} + ${b}) × ${c}`
    ans = (a + b) * c
  } else if (type === 2) {
    const a = int(6, 15, r), b = int(6, 15, r), c = int(3, 9, r), d = int(3, 9, r)
    expr = `${a} × ${b} − ${c} × ${d}`
    ans = a * b - c * d
  } else if (type === 3) {
    const q = int(6, 40, r), d = int(3, 12, r), c = int(5, 70, r)
    expr = `${q * d} ÷ ${d} + ${c}`
    ans = q + c
  } else {
    const a = int(100, 900, r), b = int(50, 400, r), c = int(20, 80, r)
    expr = `${a} − ${b} + ${c}`
    ans = a - b + c
  }
  const { options, correct } = arrange(String(ans), nearNumbers(ans, r, 0.6).map(String), r)
  return { kind: 'hitung', prompt: tr('Hitung secepatnya.', 'Work it out as fast as you can.'), stem: `${expr} = …`, options, correct, explain: `${expr} = ${ans}. ${tr('Kerjakan perkalian dan pembagian lebih dulu, kecuali ada tanda kurung.', 'Do multiplication and division first, unless there are brackets.')}` }
}

const figKey = (f: Fig) => (f.t === 'arrow' ? `a${f.rot}` : f.t === 'dots' ? `d${f.n}` : `p${f.sides}`)

function pattern(r: Rng): Question {
  const type = int(0, 2, r)
  let seq: Fig[] = []
  let pool: Fig[] = []
  let rule = ''
  if (type === 0) {
    const step = pick([45, 90, 135], r)
    const s0 = int(0, 7, r) * 45
    seq = Array.from({ length: 5 }, (_, i) => ({ t: 'arrow', rot: (s0 + i * step) % 360 }))
    pool = Array.from({ length: 8 }, (_, i) => ({ t: 'arrow', rot: i * 45 }))
    rule = tr(`Panah berputar ${step}° searah jarum jam di setiap langkah.`, `The arrow turns ${step}° clockwise at each step.`)
  } else if (type === 1) {
    const step = pick([1, 2], r)
    const s0 = step === 2 ? 1 : int(1, 4, r)
    seq = Array.from({ length: 5 }, (_, i) => ({ t: 'dots', n: s0 + i * step }))
    pool = Array.from({ length: 9 }, (_, i) => ({ t: 'dots', n: i + 1 }))
    rule = tr(`Jumlah titik bertambah ${step} di setiap langkah.`, `The number of dots grows by ${step} at each step.`)
  } else {
    const s0 = int(3, 4, r)
    seq = Array.from({ length: 5 }, (_, i) => ({ t: 'poly', sides: s0 + i }))
    pool = Array.from({ length: 9 }, (_, i) => ({ t: 'poly', sides: i + 3 }))
    rule = tr('Jumlah sisi bangun bertambah 1 di setiap langkah.', 'The shape gains one side at each step.')
  }
  const ans = seq[4]
  const wrong = shuffle(pool.filter((f) => figKey(f) !== figKey(ans)), r).slice(0, 4)
  const all = shuffle([ans, ...wrong], r)
  return {
    kind: 'pola',
    prompt: tr('Gambar mana yang melanjutkan pola ini?', 'Which figure continues the pattern?'),
    shown: seq.slice(0, 4),
    figOptions: all,
    options: all.map((_, i) => String.fromCharCode(65 + i)),
    correct: all.findIndex((f) => figKey(f) === figKey(ans)),
    explain: rule,
  }
}

export function makeQuestion(kind: Kind, r: Rng = Math.random): Question {
  switch (kind) {
    case 'deret-angka': return numberSeries(r)
    case 'deret-huruf': return letterSeries(r)
    case 'sinonim': return wordPair('sinonim', r)
    case 'antonim': return wordPair('antonim', r)
    case 'analogi': return analogy(r)
    case 'silogisme': return syllogism(r)
    case 'hitung': return quickMath(r)
    case 'pola': return pattern(r)
  }
}

/** A session of `count` questions: one subtest, or an even mix of all of them. Repeated bank questions are avoided. */
export function makeSession(kind: Kind | 'campuran', count: number, r: Rng = Math.random): Question[] {
  const kinds = kind === 'campuran' ? Array.from({ length: count }, (_, i) => KINDS[i % KINDS.length]) : Array.from({ length: count }, () => kind)
  const seen = new Set<string>()
  const out: Question[] = []
  for (const k of kind === 'campuran' ? shuffle(kinds, r) : kinds) {
    let q = makeQuestion(k, r)
    for (let tries = 0; tries < 30 && seen.has(q.prompt + (q.stem ?? '')); tries++) q = makeQuestion(k, r)
    seen.add(q.prompt + (q.stem ?? ''))
    out.push(q)
  }
  return out
}

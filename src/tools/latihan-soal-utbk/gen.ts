import { tr } from '@/lib/i18n'
import { randomInt } from '@/tools/undian/draw'

// Procedurally generated practice questions in the style of UTBK's
// reasoning tests (number series, quantitative comparison, percentages,
// speed, work rate, averages, algebra, syllogisms). Every question and
// explanation is built here, so the bank never runs out and nothing is
// copied from past papers.

export type Kind = 'pu' | 'pk'
export interface Q { kind: Kind; topic: string; q: string; options: string[]; answer: number; explain: string }

const ri = (a: number, b: number) => a + randomInt(b - a + 1)
const pick = <T,>(xs: T[]) => xs[randomInt(xs.length)]
const shuffleWith = (correct: string, wrong: string[]): { options: string[]; answer: number } => {
  const set = [...new Set([correct, ...wrong.filter((w) => w !== correct)])].slice(0, 5)
  for (let k = set.length - 1; k > 0; k--) { const j = randomInt(k + 1); [set[k], set[j]] = [set[j], set[k]] }
  return { options: set, answer: set.indexOf(correct) }
}
const near = (x: number, step = 1) => { const out = new Set<number>(); let k = 1; while (out.size < 4) { out.add(x + k * step * (randomInt(2) ? 1 : -1)); out.add(x + (k + 1) * step); k++ } return [...out].filter((y) => y !== x).slice(0, 4) }
const id = (n: number) => n.toLocaleString('id-ID')

function deret(): Q {
  const type = ri(0, 3)
  let seq: number[] = [], next = 0, why = ''
  if (type === 0) { const a = ri(2, 30), b = ri(3, 12) * (randomInt(4) ? 1 : -1); seq = Array.from({ length: 5 }, (_, k) => a + k * b); next = a + 5 * b; why = tr(`Selisih tetap ${b}.`, `Constant difference ${b}.`) }
  else if (type === 1) { const a = ri(1, 5), r = ri(2, 3); seq = Array.from({ length: 5 }, (_, k) => a * r ** k); next = a * r ** 5; why = tr(`Tiap suku dikali ${r}.`, `Each term times ${r}.`) }
  else if (type === 2) { const a = ri(1, 10), d0 = ri(1, 4), dd = ri(1, 3); seq = [a]; let d = d0; for (let k = 0; k < 5; k++) { seq.push(seq[seq.length - 1] + d); d += dd } next = seq.pop()!; why = tr(`Selisihnya naik ${dd}: ${d0}, ${d0 + dd}, ${d0 + 2 * dd}, …`, `Differences grow by ${dd}: ${d0}, ${d0 + dd}, ${d0 + 2 * dd}, …`) }
  else { const a = ri(2, 9), b = ri(20, 40), da = ri(2, 5), db = ri(2, 5); seq = [a, b, a + da, b - db, a + 2 * da, b - 2 * db]; next = a + 3 * da; why = tr(`Dua deret berselang: ${a}, ${a + da}, ${a + 2 * da}, … (+${da}) dan ${b}, ${b - db}, … (−${db}).`, `Two interleaved series: ${a}, ${a + da}, … (+${da}) and ${b}, ${b - db}, … (−${db}).`) }
  const { options, answer } = shuffleWith(id(next), near(next, Math.max(1, Math.round(Math.abs(next) / 20))).map(id))
  return { kind: 'pk', topic: tr('Deret angka', 'Number series'), q: tr(`Bilangan berikutnya dari ${seq.map(id).join(', ')}, … adalah`, `The next number after ${seq.map(id).join(', ')}, … is`), options, answer, explain: why }
}

function persen(): Q {
  const price = ri(4, 40) * 25000, d1 = pick([10, 20, 25, 30, 40]), d2 = pick([10, 20, 25])
  const final = price * (1 - d1 / 100) * (1 - d2 / 100)
  const wrong = [price * (1 - (d1 + d2) / 100), price * (1 - d1 / 100), price * (d1 / 100) * (d2 / 100), final + 5000]
  const { options, answer } = shuffleWith(`Rp${id(final)}`, wrong.map((w) => `Rp${id(w)}`))
  return { kind: 'pk', topic: tr('Persentase', 'Percentages'), q: tr(`Harga sebuah tas Rp${id(price)} mendapat diskon ${d1}% lalu diskon lagi ${d2}% dari harga setelah diskon pertama. Harga yang dibayar adalah`, `A bag costs Rp${id(price)}, gets ${d1}% off, then a further ${d2}% off the reduced price. The price paid is`), options, answer, explain: tr(`${id(price)} × ${100 - d1}% × ${100 - d2}% = ${id(final)}. Diskon bertingkat tidak boleh dijumlahkan (${d1 + d2}%).`, `${id(price)} × ${100 - d1}% × ${100 - d2}% = ${id(final)}. Successive discounts do not add up to ${d1 + d2}%.`) }
}

function kecepatan(): Q {
  const v1 = pick([40, 60, 30, 20]), v2 = pick([60, 40, 80, 120].filter((x) => x !== v1))
  const avg = (2 * v1 * v2) / (v1 + v2)
  const fmtv = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(1).replace('.', ','))
  const { options, answer } = shuffleWith(`${fmtv(avg)} km/jam`, [(v1 + v2) / 2, Math.max(v1, v2), avg + 4, avg - 3].map((x) => `${fmtv(x)} km/jam`))
  return { kind: 'pk', topic: tr('Kecepatan', 'Speed'), q: tr(`Andi berangkat ke kota B dengan kecepatan rata-rata ${v1} km/jam dan pulang melalui jalan yang sama dengan ${v2} km/jam. Kecepatan rata-rata pulang-pergi adalah`, `Andi drives to town B at ${v1} km/h and returns on the same road at ${v2} km/h. The average speed for the round trip is`), options: options.map((o) => tr(o, o.replace('jam', 'h'))), answer, explain: tr(`Jarak sama, jadi rata-rata = 2·v₁·v₂/(v₁ + v₂) = 2·${v1}·${v2}/${v1 + v2} = ${fmtv(avg)}, bukan (${v1} + ${v2})/2.`, `Equal distances, so average = 2·v₁·v₂/(v₁ + v₂) = 2·${v1}·${v2}/${v1 + v2} = ${fmtv(avg)}, not (${v1} + ${v2})/2.`) }
}

function kerja(): Q {
  const pairs = [[6, 12, 4], [10, 15, 6], [12, 24, 8], [20, 30, 12], [8, 24, 6], [9, 18, 6], [15, 10, 6], [4, 12, 3]]
  const [a, b, tog] = pick(pairs)
  const { options, answer } = shuffleWith(tr(`${tog} hari`, `${tog} days`), [tog + 1, tog + 2, (a + b) / 2, tog - 1].map((x) => tr(`${x} hari`, `${x} days`)))
  return { kind: 'pk', topic: tr('Pekerjaan bersama', 'Work rate'), q: tr(`Pak Budi dapat mengecat pagar sendirian dalam ${a} hari, sedangkan Pak Joko dalam ${b} hari. Jika bekerja bersama, pagar selesai dalam`, `Budi can paint a fence alone in ${a} days, Joko in ${b} days. Working together they finish in`), options, answer, explain: `1/${a} + 1/${b} = 1/${tog} → ${tog}` }
}

function rata(): Q {
  const n = ri(8, 30), m = ri(60, 80), x = ri(85, 100)
  const nm = (n * m + x) / (n + 1)
  const f = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', ','))
  const { options, answer } = shuffleWith(f(nm), [(m + x) / 2, m + 1, nm + 0.5, m].map(f))
  return { kind: 'pk', topic: tr('Rata-rata', 'Averages'), q: tr(`Rata-rata nilai ${n} siswa adalah ${m}. Seorang siswa baru dengan nilai ${x} bergabung. Rata-rata nilai sekarang adalah`, `The mean score of ${n} students is ${m}. A new student scoring ${x} joins. The new mean is`), options, answer, explain: `(${n}·${m} + ${x}) / ${n + 1} = ${n * m + x}/${n + 1} = ${f(nm)}` }
}

function aljabar(): Q {
  const x = ri(2, 9), a = ri(2, 6), b = ri(1, 15)
  const c = a * x + b, k = ri(1, 5)
  const ans = x * x - k
  const { options, answer } = shuffleWith(String(ans), near(ans, 2).map(String))
  return { kind: 'pk', topic: tr('Aljabar', 'Algebra'), q: tr(`Jika ${a}x + ${b} = ${c}, maka nilai x² − ${k} adalah`, `If ${a}x + ${b} = ${c}, then x² − ${k} equals`), options, answer, explain: `${a}x = ${c - b} → x = ${x} → ${x}² − ${k} = ${ans}` }
}

function banding(): Q {
  const opts = ['P > Q', 'Q > P', 'P = Q', tr('Tidak dapat ditentukan', 'Cannot be determined')]
  const t = ri(0, 3)
  let p = '', q = '', ans = 0, why = ''
  if (t === 0) { const a = ri(2, 9), b = ri(2, 9); p = `${a * 10}% × ${b * 10}`; q = `${b * 10}% × ${a * 10}`; ans = 2; why = tr('a% × b = b% × a, keduanya sama.', 'a% × b = b% × a, both equal.') }
  else if (t === 1) { const x = ri(3, 12); p = `${x}² − ${x}`; q = `${x - 1}²`; const pv = x * x - x, qv = (x - 1) ** 2; ans = pv > qv ? 0 : pv < qv ? 1 : 2; why = `P = ${pv}, Q = ${qv}` }
  else if (t === 2) { p = tr('x², jika x bilangan real', 'x², for any real x'); q = 'x'; ans = 3; why = tr('Untuk x = 0,5 maka P < Q, untuk x = 2 maka P > Q: tidak tentu.', 'For x = 0.5, P < Q; for x = 2, P > Q: undetermined.') }
  else { const a = ri(2, 5), b = ri(6, 9); p = `${a}/${b}`; q = `${a + 1}/${b + 1}`; const pv = a / b, qv = (a + 1) / (b + 1); ans = pv > qv ? 0 : 1; why = tr(`Pecahan < 1 bertambah bila pembilang dan penyebut ditambah sama: ${p} ≈ ${pv.toFixed(3)}, ${q} ≈ ${qv.toFixed(3)}.`, `A fraction < 1 grows when the same amount is added to both: ${p} ≈ ${pv.toFixed(3)}, ${q} ≈ ${qv.toFixed(3)}.`) }
  return { kind: 'pk', topic: tr('Perbandingan kuantitatif', 'Quantitative comparison'), q: `P = ${p}\nQ = ${q}\n${tr('Hubungan P dan Q yang benar adalah', 'The correct relation between P and Q is')}`, options: opts, answer: ans, explain: why }
}

const NOUNS: [string, string][] = [['pelari', 'runners'], ['penulis', 'writers'], ['petani', 'farmers'], ['pelukis', 'painters'], ['penari', 'dancers'], ['pemusik', 'musicians'], ['dokter', 'doctors'], ['atlet', 'athletes'], ['pedagang', 'traders'], ['pilot', 'pilots']]
const TRAITS: [string, string][] = [['bangun pagi', 'wake up early'], ['gemar membaca', 'love reading'], ['berolahraga rutin', 'exercise regularly'], ['memakai kacamata', 'wear glasses'], ['minum kopi', 'drink coffee'], ['tinggal di kota', 'live in the city']]

function silogisme(): Q {
  const [a, b] = [pick(NOUNS), pick(TRAITS)]
  let c = pick(NOUNS); while (c === a) c = pick(NOUNS)
  const t = ri(0, 2)
  const L = (x: [string, string]) => tr(x[0], x[1])
  if (t === 0) {
    const correct = tr(`Sebagian ${c[0]} ${b[0]}.`, `Some ${c[1]} ${b[1]}.`)
    const wrong = [tr(`Semua ${c[0]} ${b[0]}.`, `All ${c[1]} ${b[1]}.`), tr(`Semua ${a[0]} adalah ${c[0]}.`, `All ${a[1]} are ${c[1]}.`), tr(`Sebagian ${c[0]} tidak ${b[0]}.`, `Some ${c[1]} do not ${b[1]}.`), tr('Tidak dapat disimpulkan.', 'No conclusion follows.')]
    const s = shuffleWith(correct, wrong)
    return { kind: 'pu', topic: tr('Silogisme', 'Syllogism'), q: tr(`Semua ${a[0]} ${b[0]}.\nSebagian ${c[0]} adalah ${a[0]}.\nSimpulan yang paling tepat adalah`, `All ${a[1]} ${b[1]}.\nSome ${c[1]} are ${a[1]}.\nThe best conclusion is`), ...s, explain: tr(`${L(c)} yang termasuk ${L(a)} pasti ${L(b)}, jadi sebagian ${c[0]} ${b[0]}.`, `The ${c[1]} who are ${a[1]} must ${b[1]}, so some ${c[1]} ${b[1]}.`) }
  }
  if (t === 1) {
    const correct = tr(`Semua ${c[0]} tidak ${b[0]}.`, `No ${c[1]} ${b[1]}.`)
    const wrong = [tr(`Sebagian ${c[0]} ${b[0]}.`, `Some ${c[1]} ${b[1]}.`), tr(`Semua ${c[0]} ${b[0]}.`, `All ${c[1]} ${b[1]}.`), tr(`Sebagian ${a[0]} adalah ${c[0]}.`, `Some ${a[1]} are ${c[1]}.`), tr('Tidak dapat disimpulkan.', 'No conclusion follows.')]
    const s = shuffleWith(correct, wrong)
    return { kind: 'pu', topic: tr('Silogisme', 'Syllogism'), q: tr(`Semua ${a[0]} tidak ${b[0]}.\nSemua ${c[0]} adalah ${a[0]}.\nSimpulan yang paling tepat adalah`, `No ${a[1]} ${b[1]}.\nAll ${c[1]} are ${a[1]}.\nThe best conclusion is`), ...s, explain: tr(`${L(c)} termasuk ${L(a)}, dan tidak ada ${a[0]} yang ${b[0]}.`, `${L(c)} are ${a[1]}, and no ${a[1]} ${b[1]}.`) }
  }
  const correct = tr('Tidak dapat disimpulkan.', 'No conclusion follows.')
  const wrong = [tr(`Sebagian ${c[0]} ${b[0]}.`, `Some ${c[1]} ${b[1]}.`), tr(`Semua ${c[0]} ${b[0]}.`, `All ${c[1]} ${b[1]}.`), tr(`Semua ${c[0]} tidak ${b[0]}.`, `No ${c[1]} ${b[1]}.`), tr(`Sebagian ${a[0]} adalah ${c[0]}.`, `Some ${a[1]} are ${c[1]}.`)]
  const s = shuffleWith(correct, wrong)
  return { kind: 'pu', topic: tr('Silogisme', 'Syllogism'), q: tr(`Semua ${a[0]} ${b[0]}.\nSebagian ${c[0]} bukan ${a[0]}.\nSimpulan yang paling tepat adalah`, `All ${a[1]} ${b[1]}.\nSome ${c[1]} are not ${a[1]}.\nThe best conclusion is`), ...s, explain: tr(`${L(c)} yang bukan ${a[0]} bisa ${b[0]} atau tidak; premis tidak cukup.`, `${L(c)} who are not ${a[1]} may or may not ${b[1]}; the premises are not enough.`) }
}

function implikasi(): Q {
  const [p, q] = [pick([['hujan turun', 'it rains'], ['Rina lulus ujian', 'Rina passes the exam'], ['harga naik', 'prices rise']]), pick([['jalanan basah', 'the road is wet'], ['ia diberi hadiah', 'she gets a prize'], ['permintaan turun', 'demand falls']])]
  const no = (x: [string, string]) => tr(`Tidak benar bahwa ${x[0]}.`, `It is not the case that ${x[1]}.`)
  const yes = (x: [string, string]) => tr(`${x[0]}.`, `${x[1]}.`).replace(/^./, (ch) => ch.toUpperCase())
  const correct = no(p as [string, string])
  const wrong = [yes(q as [string, string]), yes(p as [string, string]), no(q as [string, string]), tr('Tidak dapat disimpulkan.', 'No conclusion follows.')]
  const s = shuffleWith(correct, wrong)
  return { kind: 'pu', topic: tr('Logika implikasi', 'Implication'), q: tr(`Jika ${p[0]}, maka ${q[0]}.\nTernyata tidak benar bahwa ${q[0]}.\nSimpulan yang sah adalah`, `If ${p[1]}, then ${q[1]}.\nIn fact, it is not the case that ${q[1]}.\nThe valid conclusion is`), ...s, explain: tr('Modus tollens: p → q dan ~q, maka ~p.', 'Modus tollens: p → q and not q, so not p.') }
}

const GENS: Record<Kind, (() => Q)[]> = { pk: [deret, persen, kecepatan, kerja, rata, aljabar, banding], pu: [silogisme, implikasi, deret, banding] }
export function makeSet(kinds: Kind[], n: number): Q[] {
  const pool = kinds.flatMap((k) => GENS[k])
  return Array.from({ length: n }, () => pick(pool)())
}

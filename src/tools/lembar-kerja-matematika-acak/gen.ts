// Random arithmetic worksheets: problems from a seed, so the same seed
// (package letter) always prints the same sheet and its answer key.
import { hash, rng } from '../pembuat-soal-dan-paket-acak/bank'

export type Op = '+' | '-' | '×' | ':'
export interface Settings {
  ops: Op[]
  /** Largest operand for + and −. */
  addMax: number
  /** Largest factor for × and the divisor/quotient for :. */
  mulA: number
  mulB: number
  /** Allow a negative result for −. */
  negative: boolean
  /** Sometimes hide an operand instead of the answer (□ + 3 = 7). */
  missing: boolean
  count: number
}

export interface Problem {
  a: number
  b: number
  op: Op
  c: number
  /** Which part is blank: 0 = a, 1 = b, 2 = answer. */
  blank: 0 | 1 | 2
}

export const LEVELS: { id: string; label: [string, string]; s: Omit<Settings, 'count' | 'missing'> }[] = [
  { id: 'k1', label: ['Kelas 1 · s.d. 20', 'Grade 1 · up to 20'], s: { ops: ['+', '-'], addMax: 20, mulA: 5, mulB: 5, negative: false } },
  { id: 'k2', label: ['Kelas 2 · s.d. 100', 'Grade 2 · up to 100'], s: { ops: ['+', '-', '×'], addMax: 100, mulA: 5, mulB: 10, negative: false } },
  { id: 'k3', label: ['Kelas 3 · perkalian 1–10', 'Grade 3 · times tables'], s: { ops: ['+', '-', '×', ':'], addMax: 1000, mulA: 10, mulB: 10, negative: false } },
  { id: 'k4', label: ['Kelas 4 · bersusun', 'Grade 4 · multi-digit'], s: { ops: ['+', '-', '×', ':'], addMax: 10000, mulA: 99, mulB: 9, negative: false } },
  { id: 'k6', label: ['Kelas 5–6 · bilangan bulat', 'Grade 5–6 · integers'], s: { ops: ['+', '-', '×', ':'], addMax: 1000, mulA: 25, mulB: 25, negative: true } },
]

/** Problems for a set code; the same settings and code always give the same ones. */
export function generate(s: Settings, seed: string): Problem[] {
  const r = rng(hash(seed || 'A'))
  const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1))
  const ops = s.ops.length ? s.ops : (['+'] as Op[])
  const out: Problem[] = []
  const seen = new Set<string>()
  for (let tries = 0; out.length < s.count && tries < s.count * 40; tries++) {
    const op = ops[Math.floor(r() * ops.length)]
    let a: number, b: number, c: number
    const lo = s.addMax > 20 ? 2 : 0
    if (op === '+') {
      a = int(lo, s.addMax)
      b = int(lo, s.negative ? s.addMax : Math.max(lo, s.addMax - a))
      c = a + b
    } else if (op === '-') {
      a = int(lo, s.addMax)
      b = s.negative ? int(lo, s.addMax) : int(0, a)
      c = a - b
    } else if (op === '×') {
      a = int(2, Math.max(2, s.mulA))
      b = int(s.mulB > 2 ? 2 : 1, Math.max(1, s.mulB))
      if (s.negative && r() < 0.3) a = -a
      c = a * b
    } else {
      b = int(2, Math.max(2, s.mulB))
      c = int(s.mulA > 2 ? 2 : 1, Math.max(1, s.mulA))
      if (s.negative && r() < 0.3) c = -c
      a = b * c
    }
    const key = `${a}${op}${b}`
    if (seen.has(key) && tries < s.count * 20) continue
    seen.add(key)
    const blank: Problem['blank'] = s.missing && r() < 0.35 ? (r() < 0.5 ? 0 : 1) : 2
    out.push({ a, b, op, c, blank })
  }
  return out
}

const n = (x: number) => (x < 0 ? `(${x})` : String(x))
const BOX = '____'

/** The problem as text; `divide` is the division sign to print. */
export function show(p: Problem, withAnswer = false, divide = ':'): string {
  const part = (i: 0 | 1 | 2, v: number) => (p.blank === i && !withAnswer ? BOX : i === 2 ? String(v) : n(v))
  return `${part(0, p.a)} ${p.op === '-' ? '−' : p.op === ':' ? divide : p.op} ${part(1, p.b)} = ${part(2, p.c)}`.replace(/-(\d)/g, '−$1')
}

/** The number that goes in the blank. */
export const answer = (p: Problem): number => (p.blank === 0 ? p.a : p.blank === 1 ? p.b : p.c)

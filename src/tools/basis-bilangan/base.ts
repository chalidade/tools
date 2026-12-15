// Number base conversion on BigInt, so 64-bit values and beyond stay exact.
import { tr } from '@/lib/i18n'

const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz'

export const PREFIX_BASE: Record<string, number> = { '0x': 16, '0b': 2, '0o': 8 }

/** Parse text in `base` (2–36). A 0x/0b/0o prefix, spaces, "_" and a leading "-" are accepted. */
export function parseBase(text: string, base: number): bigint {
  let s = text.trim().toLowerCase().replace(/[\s_]/g, '')
  let neg = false
  if (s.startsWith('-')) {
    neg = true
    s = s.slice(1)
  } else if (s.startsWith('+')) s = s.slice(1)
  const pre = s.slice(0, 2)
  if (PREFIX_BASE[pre] === base) s = s.slice(2)
  if (!s) throw new Error(tr('Masukkan angka.', 'Enter a number.'))
  let n = 0n
  const b = BigInt(base)
  for (const ch of s) {
    const d = DIGITS.indexOf(ch)
    if (d < 0 || d >= base) throw new Error(tr(`"${ch}" bukan angka basis ${base}.`, `"${ch}" is not a base ${base} digit.`))
    n = n * b + BigInt(d)
  }
  return neg ? -n : n
}

export function toBase(n: bigint, base: number): string {
  if (n === 0n) return '0'
  const neg = n < 0n
  let v = neg ? -n : n
  const b = BigInt(base)
  let out = ''
  while (v > 0n) {
    out = DIGITS[Number(v % b)] + out
    v /= b
  }
  return neg ? '-' + out : out
}

/** Groups digits from the right: 4 for binary, 2 for hex (bytes), 3 for decimal. */
export function group(s: string, size: number): string {
  const neg = s.startsWith('-')
  const body = neg ? s.slice(1) : s
  const parts: string[] = []
  for (let i = body.length; i > 0; i -= size) parts.unshift(body.slice(Math.max(0, i - size), i))
  return (neg ? '-' : '') + parts.join(' ')
}

export const WIDTHS = [8, 16, 32, 64] as const

export interface Twos {
  bits: number
  min: bigint
  max: bigint
  fits: boolean
  /** The value as unsigned bits, when it fits in the signed range. */
  unsigned: bigint
  /** The same bit pattern read as unsigned / as signed. */
  asSigned: bigint
}

/** Two's complement view of `n` in `bits` bits. `n` is the number typed (signed). */
export function twos(n: bigint, bits: number): Twos {
  const size = 1n << BigInt(bits)
  const min = -(size >> 1n)
  const max = (size >> 1n) - 1n
  const fits = n >= min && n < size // negative within signed range or unsigned pattern
  const unsigned = ((n % size) + size) % size
  const asSigned = unsigned > max ? unsigned - size : unsigned
  return { bits, min, max, fits, unsigned, asSigned }
}

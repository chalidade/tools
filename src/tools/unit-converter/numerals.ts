// Roman numerals 1–3999: pure logic.

const TABLE: [number, string][] = [
  [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
  [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
]
const VALUE: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }
const STRICT = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/

export function toRoman(n: number): string | null {
  if (!Number.isInteger(n) || n < 1 || n > 3999) return null
  let out = ''
  for (const [v, s] of TABLE)
    while (n >= v) {
      out += s
      n -= v
    }
  return out
}

/**
 * Reads a Roman numeral. `value` is what it adds up to (subtractive pairs
 * allowed), `canonical` its standard spelling; `valid` is false for
 * non-standard forms such as IIII or VX, which still get a value when they
 * can be read.
 */
export function fromRoman(input: string): { value: number; valid: boolean; canonical: string } | null {
  const s = input.trim().toUpperCase()
  if (!s || /[^IVXLCDM]/.test(s)) return null
  let total = 0
  for (let i = 0; i < s.length; i++) {
    const v = VALUE[s[i]]
    const next = VALUE[s[i + 1]] ?? 0
    total += v < next ? -v : v
  }
  if (total < 1) return null
  const canonical = toRoman(total) ?? ''
  return { value: total, valid: STRICT.test(s) && canonical === s, canonical }
}

/** A date as Roman numerals, e.g. 17.VIII.MMXXVI style parts. */
export function romanDate(d: Date) {
  return {
    day: toRoman(d.getDate())!,
    month: toRoman(d.getMonth() + 1)!,
    year: toRoman(d.getFullYear()) ?? String(d.getFullYear()),
  }
}

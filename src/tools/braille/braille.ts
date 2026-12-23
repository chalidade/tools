// Braille Unicode (U+2800..U+283F): bit 0..5 = dots 1..6.
// Letters a–z, the number sign ⠼ and the capital sign ⠠ are the same in
// Indonesian and English (Grade 1 / uncontracted); punctuation follows the
// common English Grade 1 table and may differ in details from official
// Indonesian conventions.

const dots = (...d: number[]) => String.fromCharCode(0x2800 + d.reduce((a, n) => a | (1 << (n - 1)), 0))

const LETTERS: Record<string, string> = {
  a: dots(1), b: dots(1, 2), c: dots(1, 4), d: dots(1, 4, 5), e: dots(1, 5),
  f: dots(1, 2, 4), g: dots(1, 2, 4, 5), h: dots(1, 2, 5), i: dots(2, 4), j: dots(2, 4, 5),
  k: dots(1, 3), l: dots(1, 2, 3), m: dots(1, 3, 4), n: dots(1, 3, 4, 5), o: dots(1, 3, 5),
  p: dots(1, 2, 3, 4), q: dots(1, 2, 3, 4, 5), r: dots(1, 2, 3, 5), s: dots(2, 3, 4), t: dots(2, 3, 4, 5),
  u: dots(1, 3, 6), v: dots(1, 2, 3, 6), w: dots(2, 4, 5, 6), x: dots(1, 3, 4, 6), y: dots(1, 3, 4, 5, 6), z: dots(1, 3, 5, 6),
}
const DIGIT_LETTER = 'jabcdefghi' // 0..9 use the letters j,a..i

export const NUMBER_SIGN = dots(3, 4, 5, 6)
export const CAPITAL_SIGN = dots(6)
const DECIMAL = dots(2, 5, 6)

const PUNCT: Record<string, string> = {
  '.': dots(2, 5, 6), ',': dots(2), ';': dots(2, 3), ':': dots(2, 5), '!': dots(2, 3, 5), '?': dots(2, 3, 6),
  "'": dots(3), '’': dots(3), '-': dots(3, 6), '–': dots(3, 6), '/': dots(3, 4),
  '"': dots(2, 3, 6), '“': dots(2, 3, 6), '”': dots(3, 5, 6),
  '(': dots(5) + dots(1, 2, 6), ')': dots(5) + dots(3, 4, 5),
  '@': dots(4) + dots(1), '*': dots(5) + dots(3, 5), '+': dots(2, 3, 5), '=': dots(2, 3, 5, 6),
}

const REV = new Map<string, string>()
for (const [k, v] of Object.entries(LETTERS)) REV.set(v, k)
const REV_PUNCT = new Map<string, string>()
for (const k of ['.', ',', ';', ':', '!', '?', "'", '-', '/', '"', '(', ')', '@', '*', '+', '=']) if (!REV_PUNCT.has(PUNCT[k])) REV_PUNCT.set(PUNCT[k], k)
// ⠲ (dots 256) doubles as the decimal point inside a number and as a full stop outside it.

export function textToBraille(text: string): string {
  let out = ''
  let inNumber = false
  const chars = Array.from(text.normalize('NFC'))
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    if (ch === '\n' || ch === '\t') { out += ch; inNumber = false; continue }
    if (/\s/.test(ch)) { out += '\u2800'; inNumber = false; continue }
    if (/[0-9]/.test(ch)) {
      if (!inNumber) { out += NUMBER_SIGN; inNumber = true }
      out += LETTERS[DIGIT_LETTER[+ch]]
      continue
    }
    if (inNumber && (ch === '.' || ch === ',') && /[0-9]/.test(chars[i + 1] ?? '')) { out += DECIMAL; continue }
    const lower = ch.toLowerCase()
    const base = lower.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    if (/^[a-z]$/.test(base) && LETTERS[base]) {
      // A letter a–j right after a number needs no cancel in practice only for k+; keep it simple:
      if (inNumber && /[a-j]/.test(base)) out += dots(5, 6) // letter indicator ends number mode
      inNumber = false
      if (ch !== lower) {
        // run of capitals: word indicator ⠠⠠, single capital ⠠
        let j = i
        while (j < chars.length && /\p{Lu}/u.test(chars[j])) j++
        if (j - i >= 2 && !/\p{L}/u.test(chars[j] ?? '')) {
          out += CAPITAL_SIGN + CAPITAL_SIGN
          for (; i < j; i++) out += LETTERS[chars[i].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')] ?? ''
          i--
          continue
        }
        out += CAPITAL_SIGN
      }
      out += LETTERS[base]
      continue
    }
    inNumber = false
    out += PUNCT[ch] ?? '' // unknown characters are skipped
  }
  return out
}

export function brailleToText(braille: string): string {
  const cs = Array.from(braille)
  let out = ''
  let num = false
  let cap: 0 | 1 | 2 = 0
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i]
    if (c === '\n' || c === '\t') { out += c; num = false; continue }
    if (c === '\u2800' || c === ' ') { out += ' '; num = false; cap = 0; continue }
    if (c === NUMBER_SIGN) { num = true; continue }
    if (c === dots(5, 6) && num) { num = false; continue }
    if (c === CAPITAL_SIGN) {
      if (cs[i + 1] === CAPITAL_SIGN) { cap = 2; i++ } else cap = 1
      continue
    }
    if (num) {
      if (c === DECIMAL) { out += '.'; continue }
      const l = REV.get(c)
      const d = l ? DIGIT_LETTER.indexOf(l) : -1
      if (d >= 0) { out += d; continue }
      num = false
    }
    const l = REV.get(c)
    if (l) { out += cap ? l.toUpperCase() : l; if (cap === 1) cap = 0; continue }
    // two-cell punctuation: ⠐ + cell
    if (c === dots(5) && cs[i + 1]) {
      const p = REV_PUNCT.get(c + cs[i + 1])
      if (p) { out += p; i++; continue }
    }
    if (c === dots(4) && cs[i + 1] === dots(1)) { out += '@'; i++; continue }
    const p = REV_PUNCT.get(c)
    out += p ?? '?'
  }
  return out
}

// North American ASCII Braille (BRF), indexed by dot value 0..63.
const BRF = ' A1B\'K2L@CIF/MSP"E3H9O6R^DJG>NTQ,*5<-U8V.%[$+X!&;:4\\0Z7(_?W]#Y)='
export function toBrf(braille: string): string {
  return Array.from(braille).map((c) => {
    if (c === '\n') return '\r\n'
    const v = c.charCodeAt(0) - 0x2800
    return v >= 0 && v < 64 ? BRF[v] : c
  }).join('')
}

/** Dot numbers (1–6) of a cell, e.g. ⠓ → [1,2,5]. */
export function cellDots(c: string): number[] {
  const v = c.charCodeAt(0) - 0x2800
  if (!(v >= 0 && v < 64)) return []
  return [1, 2, 3, 4, 5, 6].filter((n) => v & (1 << (n - 1)))
}

/** Perkins-style keys: S D F = dots 3 2 1, J K L = dots 4 5 6. */
export const KEY_DOT: Record<string, number> = { f: 1, d: 2, s: 3, j: 4, k: 5, l: 6 }
export const dotsToCell = (set: Iterable<number>) =>
  String.fromCharCode(0x2800 + [...set].reduce((a, n) => a | (1 << (n - 1)), 0))

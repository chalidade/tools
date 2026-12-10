// Unicode "fonts": letters mapped to the Mathematical Alphanumeric Symbols
// block and friends. They are separate characters, not styling, so screen
// readers and search may not read them as normal letters.

export interface FancyStyle {
  id: string
  label: [string, string]
  convert: (s: string) => string
}

const A = 'A'.codePointAt(0)!
const a = 'a'.codePointAt(0)!
const ZERO = '0'.codePointAt(0)!

/** Maps A–Z, a–z (and 0–9 when given) to a block starting at the given code points; `holes` fills the gaps Unicode left. */
function block(upper: number, lower: number, digits: number | null, holes: Record<string, string> = {}) {
  return (s: string) =>
    Array.from(s)
      .map((ch) => {
        if (holes[ch]) return holes[ch]
        const c = ch.codePointAt(0)!
        if (c >= A && c <= A + 25) return String.fromCodePoint(upper + c - A)
        if (c >= a && c <= a + 25) return String.fromCodePoint(lower + c - a)
        if (digits !== null && c >= ZERO && c <= ZERO + 9) return String.fromCodePoint(digits + c - ZERO)
        return ch
      })
      .join('')
}

function table(map: Record<string, string>, lower = true) {
  return (s: string) =>
    Array.from(lower ? s.toLowerCase() : s)
      .map((ch) => map[ch] ?? ch)
      .join('')
}

const combine = (mark: string) => (s: string) =>
  Array.from(s)
    .map((ch) => (ch === ' ' || ch === '\n' ? ch : ch + mark))
    .join('')

const SMALL_CAPS: Record<string, string> = Object.fromEntries(
  [...'abcdefghijklmnopqrstuvwxyz'].map((c, i) => [c, 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'[i]]),
)
const UPSIDE: Record<string, string> = Object.fromEntries(
  [...'abcdefghijklmnopqrstuvwxyz0123456789.,!?\'"()[]{}<>_&'].map((c, i) => [c, [...'ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz0ƖᄅƐㄣϛ9ㄥ86˙\'¡¿,„)(][}{><‾⅋'][i]]),
)
const CIRCLED_NEG: Record<string, string> = Object.fromEntries([...'abcdefghijklmnopqrstuvwxyz'].map((c, i) => [c, String.fromCodePoint(0x1f150 + i)]))
const SQUARED: Record<string, string> = Object.fromEntries([...'abcdefghijklmnopqrstuvwxyz'].map((c, i) => [c, String.fromCodePoint(0x1f130 + i)]))

export const STYLES: FancyStyle[] = [
  { id: 'bold', label: ['Tebal (serif)', 'Bold (serif)'], convert: block(0x1d400, 0x1d41a, 0x1d7ce) },
  { id: 'italic', label: ['Miring (serif)', 'Italic (serif)'], convert: block(0x1d434, 0x1d44e, null, { h: 'ℎ' }) },
  { id: 'bold-italic', label: ['Tebal miring', 'Bold italic'], convert: block(0x1d468, 0x1d482, null) },
  { id: 'sans-bold', label: ['Tebal (sans)', 'Bold (sans)'], convert: block(0x1d5d4, 0x1d5ee, 0x1d7ec) },
  { id: 'sans-italic', label: ['Miring (sans)', 'Italic (sans)'], convert: block(0x1d608, 0x1d622, null) },
  { id: 'sans-bold-italic', label: ['Tebal miring (sans)', 'Bold italic (sans)'], convert: block(0x1d63c, 0x1d656, null) },
  {
    id: 'script',
    label: ['Tulisan tangan', 'Script'],
    convert: block(0x1d49c, 0x1d4b6, null, { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' }),
  },
  { id: 'bold-script', label: ['Tulisan tangan tebal', 'Bold script'], convert: block(0x1d4d0, 0x1d4ea, null) },
  { id: 'fraktur', label: ['Gotik', 'Fraktur'], convert: block(0x1d504, 0x1d51e, null, { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' }) },
  { id: 'bold-fraktur', label: ['Gotik tebal', 'Bold fraktur'], convert: block(0x1d56c, 0x1d586, null) },
  { id: 'double', label: ['Garis ganda', 'Double-struck'], convert: block(0x1d538, 0x1d552, 0x1d7d8, { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' }) },
  { id: 'mono', label: ['Mesin ketik', 'Monospace'], convert: block(0x1d670, 0x1d68a, 0x1d7f6) },
  { id: 'circled', label: ['Bulat', 'Circled'], convert: block(0x24b6, 0x24d0, null, { '0': '⓪', ...Object.fromEntries([...'123456789'].map((d, i) => [d, String.fromCodePoint(0x2460 + i)])) }) },
  { id: 'circled-neg', label: ['Bulat hitam', 'Black circled'], convert: table(CIRCLED_NEG) },
  { id: 'squared', label: ['Kotak', 'Squared'], convert: table(SQUARED) },
  { id: 'fullwidth', label: ['Lebar', 'Fullwidth'], convert: (s) => Array.from(s).map((ch) => { const c = ch.codePointAt(0)!; return c >= 0x21 && c <= 0x7e ? String.fromCodePoint(c + 0xfee0) : ch === ' ' ? '　' : ch }).join('') },
  { id: 'small-caps', label: ['Kapital kecil', 'Small caps'], convert: table(SMALL_CAPS) },
  { id: 'upside', label: ['Terbalik', 'Upside down'], convert: (s) => Array.from(table(UPSIDE)(s)).reverse().join('') },
  { id: 'strike', label: ['Dicoret', 'Strikethrough'], convert: combine('̶') },
  { id: 'underline', label: ['Garis bawah', 'Underline'], convert: combine('̲') },
]

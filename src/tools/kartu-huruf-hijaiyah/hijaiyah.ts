// The 30 hijaiyah letters as taught in Indonesian TPQ (28 letters plus
// lam-alif and hamzah), their Indonesian names, the Latin sound used in
// Iqro'-style reading, whether they join to the next letter, and the
// harakat marks.

export interface Huruf { ch: string; name: string; lat: string; joins: boolean }

export const HURUF: Huruf[] = [
  ['ا', 'Alif', '', false], ['ب', 'Ba', 'b', true], ['ت', 'Ta', 't', true], ['ث', 'Tsa', 'ts', true], ['ج', 'Jim', 'j', true], ['ح', 'Ha', 'ḥ', true], ['خ', 'Kho', 'kh', true],
  ['د', 'Dal', 'd', false], ['ذ', 'Dzal', 'dz', false], ['ر', 'Ro', 'r', false], ['ز', 'Zai', 'z', false], ['س', 'Sin', 's', true], ['ش', 'Syin', 'sy', true], ['ص', 'Shod', 'sh', true],
  ['ض', 'Dhod', 'dh', true], ['ط', 'Tho', 'th', true], ['ظ', 'Zho', 'zh', true], ['ع', '‘Ain', '‘', true], ['غ', 'Ghoin', 'gh', true], ['ف', 'Fa', 'f', true], ['ق', 'Qof', 'q', true],
  ['ك', 'Kaf', 'k', true], ['ل', 'Lam', 'l', true], ['م', 'Mim', 'm', true], ['ن', 'Nun', 'n', true], ['و', 'Wau', 'w', false], ['ه', 'Ha’', 'h', true], ['لا', 'Lam alif', 'l', false],
  ['ء', 'Hamzah', '’', false], ['ي', 'Ya', 'y', true],
].map(([ch, name, lat, joins]) => ({ ch: ch as string, name: name as string, lat: lat as string, joins: joins as boolean }))

export type Harakat = 'none' | 'fathah' | 'kasrah' | 'dhammah' | 'fathatain' | 'kasratain' | 'dhammatain' | 'sukun'
export const MARKS: Record<Exclude<Harakat, 'none'>, { mark: string; vowel: string; name: [string, string] }> = {
  fathah: { mark: '\u064E', vowel: 'a', name: ['Fathah', 'Fatha'] },
  kasrah: { mark: '\u0650', vowel: 'i', name: ['Kasrah', 'Kasra'] },
  dhammah: { mark: '\u064F', vowel: 'u', name: ['Dhammah', 'Damma'] },
  fathatain: { mark: '\u064B', vowel: 'an', name: ['Fathatain', 'Tanwin fatha'] },
  kasratain: { mark: '\u064D', vowel: 'in', name: ['Kasratain', 'Tanwin kasra'] },
  dhammatain: { mark: '\u064C', vowel: 'un', name: ['Dhammatain', 'Tanwin damma'] },
  sukun: { mark: '\u0652', vowel: '', name: ['Sukun', 'Sukun'] },
}

/** The letter with a harakat, and how it is read. Alif takes a hamzah seat for a vowel. */
export function withHarakat(h: Huruf, k: Harakat): { text: string; read: string } {
  if (k === 'none') return { text: h.ch, read: h.name }
  const m = MARKS[k]
  if (h.ch === 'ا') {
    if (k === 'sukun') return { text: 'ا', read: '—' }
    const seat = k === 'kasrah' || k === 'kasratain' ? 'إ' : 'أ'
    return { text: seat + m.mark + (k === 'fathatain' ? 'ا' : ''), read: m.vowel }
  }
  if (h.ch === 'لا') return { text: k === 'sukun' ? 'لا' : 'لَا', read: 'lā' }
  const tanwinAlif = k === 'fathatain' && h.ch !== 'ء' ? 'ا' : ''
  const read = k === 'sukun' ? `${h.lat || ''} (${'mati'})` : `${h.lat}${m.vowel}`
  return { text: h.ch + m.mark + tanwinAlif, read }
}

/** Isolated, initial, medial and final shapes using the tatweel. */
export function forms(h: Huruf) {
  const T = '\u0640'
  if (h.ch === 'ء') return [h.ch]
  return h.joins ? [h.ch, h.ch + T, T + h.ch + T, T + h.ch] : [h.ch, T + h.ch]
}

export const AR_FONT = "'Amiri', 'Scheherazade New', 'Noto Naskh Arabic', 'Traditional Arabic', 'Arabic Typesetting', 'Geeza Pro', serif"

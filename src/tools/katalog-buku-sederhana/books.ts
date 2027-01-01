import { rowId } from '@/lib/use-saved'

// Shared library data: the catalogue (saved under `katalog-buku`, also read
// by Peminjaman Buku), DDC main classes, call numbers in the usual
// Indonesian school-library form (class / 3 letters of the author's entry
// name / first letter of the title) and ISBN check digits.

export interface Book { id: string; code: string; title: string; author: string; publisher: string; year: string; isbn: string; ddc: string; copies: string; shelf: string }
export const CATALOG_KEY = 'katalog-buku'

export const DDC: [string, string, string][] = [
  ['000', 'Karya umum, komputer', 'General works, computing'], ['100', 'Filsafat & psikologi', 'Philosophy & psychology'], ['200', 'Agama', 'Religion'], ['2X0', 'Islam (adaptasi Indonesia)', 'Islam (Indonesian expansion)'],
  ['300', 'Ilmu sosial', 'Social sciences'], ['400', 'Bahasa', 'Language'], ['500', 'Sains & matematika', 'Science & maths'], ['600', 'Teknologi & ilmu terapan', 'Technology'],
  ['700', 'Kesenian & olahraga', 'Arts & recreation'], ['800', 'Kesusastraan', 'Literature'], ['900', 'Sejarah & geografi', 'History & geography'],
]

const ARTICLES = /^(the|a|an|al-|el-)\s*/i
export function authorCode(author: string) {
  const a = author.trim()
  if (!a) return 'xxx'
  const name = a.includes(',') ? a.split(',')[0] : a.split(/\s+/).pop()!
  return (name.replace(/[^\p{L}]/gu, '').slice(0, 3) || 'xxx').replace(/^./, (c) => c.toUpperCase()).replace(/(?<=^.)(.+)/, (m) => m.toLowerCase())
}
export const titleLetter = (title: string) => (title.trim().replace(ARTICLES, '').match(/\p{L}/u)?.[0] ?? 'x').toLowerCase()
export const callNumber = (b: Book) => [b.ddc.trim() || '000', authorCode(b.author), titleLetter(b.title)]

export function isbnOk(raw: string): boolean | null {
  const s = raw.replace(/[-\s]/g, '').toUpperCase()
  if (!s) return null
  if (/^\d{9}[\dX]$/.test(s)) { const sum = [...s].reduce((a, c, i) => a + (c === 'X' ? 10 : +c) * (10 - i), 0); return sum % 11 === 0 }
  if (/^\d{13}$/.test(s)) { const sum = [...s].reduce((a, c, i) => a + +c * (i % 2 ? 3 : 1), 0); return sum % 10 === 0 }
  return false
}

export const blankBook = (p: Partial<Book> = {}): Book => ({ id: rowId(), code: '', title: '', author: '', publisher: '', year: '', isbn: '', ddc: '', copies: '1', shelf: '', ...p })

export function readCatalog(): Book[] {
  try { const raw = JSON.parse(localStorage.getItem(CATALOG_KEY) ?? 'null') as { books?: Book[] } | null; return raw?.books ?? [] } catch { return [] }
}

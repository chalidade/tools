// Reading a shop receipt: photo → straightened, black-and-white page (Scan
// Dokumen's edge detection) → Tesseract (ind+eng, bundled) → guesses for the
// shop name, date and total. Every guess is shown as an editable field.

import { decodeImage, newCanvas } from '@/lib/image'
import { applyScanMode, detectDocument, outputSize, warpQuad, type Rgba } from '@/tools/scan/geometry'

export interface ReceiptGuess {
  store: string
  date: string | null
  total: number | null
  items: { name: string; amount: number }[]
  text: string
}

/** "12.500", "12,500", "Rp12.500,00", "12500" → 12500. Rupiah have no cents, so a trailing ",00"/".00" is dropped. */
export function parseAmount(s: string): number | null {
  const m = s.replace(/\s/g, '').match(/\d[\d.,]*/)
  if (!m) return null
  const x = m[0].replace(/[.,]$/, '').replace(/[.,]\d{2}$/, '')
  const n = Number(x.replace(/[.,]/g, ''))
  return Number.isFinite(n) && n > 0 ? n : null
}

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, peb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, agt: 8, aug: 8, ags: 8, sep: 9, okt: 10, oct: 10, nov: 11, nop: 11, des: 12, dec: 12,
}

const iso = (y: number, m: number, d: number) => {
  if (y < 100) y += 2000
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 2000 || y > 2100) return null
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

/** First date on the receipt: 04/12/2026, 04-12-26, 2026-12-04, 4 Des 2026, 04.12.2026. Day first, as in Indonesia. */
export function findDate(text: string): string | null {
  let m = text.match(/\b(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\b/)
  if (m) return iso(+m[1], +m[2], +m[3])
  m = text.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b/)
  if (m) return iso(+m[3], +m[2], +m[1])
  m = text.match(/\b(\d{1,2})\s*[-/ ]?\s*([A-Za-z]{3})[a-z]*\s*[-/ ]?\s*(\d{2,4})\b/)
  if (m && MONTHS[m[2].toLowerCase()]) return iso(+m[3], MONTHS[m[2].toLowerCase()], +m[1])
  return null
}

const TOTAL_WORDS = /\b(grand\s*total|total\s*belanja|total\s*bayar|total\s*harga|total|jumlah|jml|tagihan|netto|amount\s*due)\b/i
const SKIP_WORDS = /\b(sub\s*total|subtotal|total\s*item|total\s*qty|qty|diskon|disc|hemat|ppn|pajak|tax|kembali|kembalian|change|poin|point)\b/i
const PAY_WORDS = /\b(tunai|cash|debit|kredit|qris|ovo|gopay|dana|shopeepay|bayar)\b/i
const amountsIn = (line: string) => (line.match(/\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{2})?|\d{4,}/g) ?? []).map(parseAmount).filter((n): n is number => n !== null)

/** The paid total: a TOTAL/JUMLAH line wins, then a payment line (TUNAI), then the largest amount. */
export function findTotal(lines: string[]): number | null {
  const pick = (re: RegExp) => {
    for (let i = lines.length - 1; i >= 0; i--) {
      const l = lines[i]
      if (!re.test(l) || SKIP_WORDS.test(l.replace(TOTAL_WORDS, ''))) continue
      const a = amountsIn(l)
      const next = a.length ? a : amountsIn(lines[i + 1] ?? '')
      if (next.length) return next[next.length - 1]
    }
    return null
  }
  const total = pick(TOTAL_WORDS)
  if (total) return total
  const pay = pick(PAY_WORDS)
  if (pay) return pay
  const all = lines.flatMap(amountsIn).filter((n) => n < 100_000_000)
  return all.length ? Math.max(...all) : null
}

/** The shop is usually the first line with several letters that isn't an address or phone. */
export function findStore(lines: string[]): string {
  for (const l of lines.slice(0, 6)) {
    const letters = l.replace(/[^A-Za-z]/g, '')
    if (letters.length < 3) continue
    if (/\b(jl|jalan|telp|tel|phone|npwp|no\.|kel|kec)\b/i.test(l)) continue
    return l.replace(/[^\w &'.-]/g, '').replace(/\s+/g, ' ').trim()
  }
  return ''
}

/** Lines that look like "ITEM NAME   12.500" between the header and the totals. */
export function findItems(lines: string[]): { name: string; amount: number }[] {
  const out: { name: string; amount: number }[] = []
  for (const l of lines) {
    if (TOTAL_WORDS.test(l) || SKIP_WORDS.test(l) || PAY_WORDS.test(l)) continue
    const m = l.match(/^(.*?[A-Za-z]{2}.*?)\s+(?:\d+\s*[xX@]\s*[\d.,]+\s+)?(\d{1,3}(?:[.,]\d{3})+|\d{4,})\s*$/)
    if (!m) continue
    const amount = parseAmount(m[2])
    // "AQUA 600ML  2  3.500" → "AQUA 600ML"; "Harga/L : Rp." is a label, not an item.
    const name = m[1].replace(/\s+\d+(?:[.,]\d+)?\s*[xX@]?\s+[\d.,]+$/, '').replace(/\s+/g, ' ').trim()
    if (amount && !/[:=]\s*(rp\.?)?$/i.test(name) && !/harga/i.test(name)) out.push({ name, amount })
  }
  return out.slice(0, 40)
}

export function parseReceipt(text: string): ReceiptGuess {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
  return { store: findStore(lines), date: findDate(text), total: findTotal(lines), items: findItems(lines), text }
}

/** Straightened B/W receipt canvas for OCR, plus a small JPEG of the photo to keep with the record. */
export async function prepareReceipt(file: File): Promise<{ page: HTMLCanvasElement; photo: Blob }> {
  const img = await decodeImage(file)
  try {
    const k = Math.min(1, 2000 / Math.max(img.width, img.height))
    const canvas = newCanvas(img.width * k, img.height * k)
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    ctx.drawImage(img.source, 0, 0, canvas.width, canvas.height)
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const px: Rgba = { data: data.data, width: data.width, height: data.height }
    const quad = detectDocument(px)
    let page = canvas
    if (quad) {
      const { width, height } = outputSize(quad, 2000)
      const out = warpQuad(px, quad, width, height)
      applyScanMode(out, 'gray')
      page = newCanvas(width, height)
      page.getContext('2d')!.putImageData(new ImageData(out.data as Uint8ClampedArray<ArrayBuffer>, width, height), 0, 0)
    }
    // Keep a modest copy of the photo: receipts pile up.
    const keep = Math.min(1, 1200 / Math.max(page.width, page.height))
    const small = newCanvas(page.width * keep, page.height * keep)
    small.getContext('2d')!.drawImage(page, 0, 0, small.width, small.height)
    const photo = await new Promise<Blob>((res, rej) => small.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), 'image/jpeg', 0.75))
    return { page, photo }
  } finally {
    img.close()
  }
}

/** Packages leave the reader out: Tesseract and its language data would add 12 MB to each. There the photo is attached and the amount typed. */
export const CAN_READ = import.meta.env.BASE_URL !== 'https://lab.covatom.com/' // written out, so the bundler can drop the reader's files

/** OCR the prepared page. Loads Tesseract on first use. */
export async function readReceipt(page: HTMLCanvasElement, onProgress: (p: number) => void): Promise<ReceiptGuess> {
  if (!CAN_READ) return parseReceipt('')
  const { createOcr } = await import('@/tools/ocr/engine')
  const worker = await createOcr('ind+eng', (p) => p.status.startsWith('recognizing') && onProgress(p.progress))
  try {
    const { data } = await worker.recognize(page)
    return parseReceipt(data.text)
  } finally {
    await worker.terminate().catch(() => {})
  }
}

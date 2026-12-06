// Draws the invoice with pdf-lib (a dynamic import, loaded on "Unduh PDF"). A4,
// built-in Helvetica, logo and QRIS embedded from the data URLs kept on the device.

import { getLang, locale, tr } from '@/lib/i18n'
import { parseNumber, toWords } from '@/tools/terbilang/terbilang'
import { wrapText } from '@/tools/kwitansi/doc'
import { compute, num, type Currency, type Line } from './calc'

export interface Party {
  name: string
  address: string
}

export interface InvoiceData {
  number: string
  date: string
  due: string
  seller: Party
  buyer: Party
  /** Data URLs (PNG/JPEG) or ''. */
  logo: string
  qris: string
  currency: Currency
  lines: Line[]
  discountKind: 'amount' | 'percent'
  discount: string
  taxLabel: string
  taxPercent: string
  downPayment: string
  payment: string
  notes: string
  signer: string
}

export const money = (n: number, c: Currency) =>
  `${c.symbol} ${new Intl.NumberFormat(locale(), { minimumFractionDigits: c.decimals, maximumFractionDigits: c.decimals }).format(n)}`

/** "Dua juta rupiah" for IDR; other currencies get no spelled-out line. */
export function amountWords(n: number, c: Currency): string {
  if (c.code !== 'IDR' || n <= 0) return ''
  return toWords(parseNumber(String(n))!, { lang: getLang(), currency: true, case: 'sentence' })
}

const longDate = (iso: string) => {
  const d = new Date(iso + 'T00:00:00')
  return isNaN(+d) ? iso : d.toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' })
}

const dataBytes = (url: string) => Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0))

export async function buildPdf(d: InvoiceData): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const known = new Set(font.getCharacterSet())
  const clean = (s: string) => [...s.replace(/[\t\r]/g, ' ')].map((c) => (c === '\n' || known.has(c.codePointAt(0)!) ? c : '?')).join('')
  const embed = async (url: string) => {
    if (!url) return null
    try {
      return url.startsWith('data:image/png') ? await doc.embedPng(dataBytes(url)) : await doc.embedJpg(dataBytes(url))
    } catch {
      return null
    }
  }
  const logo = await embed(d.logo)
  const qris = await embed(d.qris)

  const W = 595
  const H = 842
  const M = 48
  const ink = rgb(0.1, 0.1, 0.12)
  const muted = rgb(0.4, 0.4, 0.45)
  const hair = rgb(0.8, 0.8, 0.84)
  const accent = rgb(0.13, 0.4, 0.28)
  let page = doc.addPage([W, H])
  let y = H - M

  const wd = (s: string, size: number, f = font) => f.widthOfTextAtSize(clean(s), size)
  const put = (s: string, x: number, size = 10, f = font, color = ink) => page.drawText(clean(s), { x, y, size, font: f, color })
  const right = (s: string, xr: number, size = 10, f = font) => put(s, xr - wd(s, size, f), size, f)
  const rule = (yy = y, color = hair) => page.drawLine({ start: { x: M, y: yy }, end: { x: W - M, y: yy }, thickness: 0.6, color })
  const ensure = (need: number) => {
    if (y - need < M) {
      page = doc.addPage([W, H])
      y = H - M
    }
  }
  const para = (s: string, x: number, max: number, size = 10, f = font, color = ink) => {
    for (const l of wrapText(clean(s), (t) => wd(t, size, f), max)) {
      ensure(size + 4)
      page.drawText(l, { x, y, size, font: f, color })
      y -= size + 4
    }
  }

  // Header: logo and seller on the left, title and numbers on the right.
  const top = y
  let leftX = M
  if (logo) {
    const k = Math.min(110 / logo.width, 56 / logo.height, 1)
    page.drawImage(logo, { x: M, y: y - logo.height * k + 8, width: logo.width * k, height: logo.height * k })
    leftX = M + logo.width * k + 14
  }
  y = top
  put(d.seller.name || tr('Nama usaha', 'Business name'), leftX, 14, bold)
  y -= 16
  para(d.seller.address, leftX, 250, 9, font, muted)
  const leftEnd = y
  y = top
  right('INVOICE', W - M, 22, bold)
  y -= 20
  right(d.number, W - M, 10, bold)
  y -= 14
  right(`${tr('Tanggal', 'Date')}: ${longDate(d.date)}`, W - M, 9)
  y -= 12
  if (d.due) right(`${tr('Jatuh tempo', 'Due')}: ${longDate(d.due)}`, W - M, 9)
  y = Math.min(leftEnd, y) - 14
  rule(y, accent)
  y -= 22

  put(tr('DITAGIHKAN KEPADA', 'BILL TO'), M, 8, bold, muted)
  y -= 14
  put(d.buyer.name || '-', M, 11, bold)
  y -= 15
  para(d.buyer.address, M, 300, 9, font, muted)
  y -= 12

  // Items table.
  const cur = d.currency
  const cQty = W - M - 200
  const cPrice = W - M - 95
  const cEnd = W - M
  ensure(40)
  page.drawRectangle({ x: M, y: y - 6, width: W - M * 2, height: 20, color: rgb(0.95, 0.96, 0.95) })
  put(tr('Deskripsi', 'Description'), M + 6, 9, bold)
  right(tr('Jml', 'Qty'), cQty, 9, bold)
  right(tr('Harga', 'Price'), cPrice, 9, bold)
  right(tr('Jumlah', 'Amount'), cEnd - 6, 9, bold)
  y -= 22
  for (const l of d.lines) {
    const name = l.name.trim()
    if (!name && !num(l.price)) continue
    const rows = wrapText(clean(name || '-'), (s) => wd(s, 10), cQty - M - 60)
    ensure(rows.length * 14 + 8)
    const lineTotal = num(l.qty) * num(l.price)
    right(new Intl.NumberFormat(locale(), { maximumFractionDigits: 3 }).format(num(l.qty)), cQty, 10)
    right(money(num(l.price), cur), cPrice, 10)
    right(money(Math.round(lineTotal * 10 ** cur.decimals) / 10 ** cur.decimals, cur), cEnd - 6, 10)
    for (const r of rows) {
      page.drawText(r, { x: M + 6, y, size: 10, font, color: ink })
      y -= 14
    }
    y -= 2
    rule(y + 6)
  }

  // Totals.
  const s = compute(d.lines, d.discountKind, d.discount, d.taxPercent, d.downPayment, cur.decimals)
  y -= 8
  const tl = W - M - 230
  const row = (label: string, value: string, strong = false, color = ink) => {
    ensure(20)
    page.drawText(clean(label), { x: tl, y, size: strong ? 11 : 10, font: strong ? bold : font, color })
    right(value, cEnd - 6, strong ? 11 : 10, strong ? bold : font)
    y -= strong ? 18 : 15
  }
  row('Subtotal', money(s.subtotal, cur))
  if (s.discount) row(tr('Diskon', 'Discount') + (d.discountKind === 'percent' ? ` (${num(d.discount)}%)` : ''), '- ' + money(s.discount, cur))
  if (s.tax) row(`${d.taxLabel || tr('Pajak', 'Tax')} (${num(d.taxPercent)}%)`, money(s.tax, cur))
  rule(y + 10, ink)
  y -= 4
  row('Total', money(s.total, cur), true)
  if (s.downPayment) {
    row(tr('Uang muka', 'Down payment'), '- ' + money(s.downPayment, cur))
    row(tr('Sisa tagihan', 'Balance due'), money(s.due, cur), true, accent)
  }
  const words = amountWords(s.downPayment ? s.due : s.total, cur)
  if (words) {
    y -= 4
    para(`${tr('Terbilang', 'In words')}: ${words}`, M, W - M * 2, 9, font, muted)
  }

  // Payment details and QRIS, then notes and signature.
  y -= 12
  if (d.payment.trim() || qris) {
    const qSize = qris ? 96 : 0
    ensure(Math.max(60, qSize + 20))
    const blockTop = y
    put(tr('PEMBAYARAN', 'PAYMENT'), M, 8, bold, muted)
    y -= 14
    para(d.payment, M, qris ? W - M * 2 - qSize - 20 : 320, 10)
    const textEnd = y
    if (qris) {
      const k = Math.min(qSize / qris.width, qSize / qris.height)
      const w = qris.width * k
      const h = qris.height * k
      page.drawImage(qris, { x: W - M - w, y: blockTop - 4 - h, width: w, height: h })
      y = Math.min(textEnd, blockTop - h - 10)
    }
    y -= 10
  }
  if (d.notes.trim()) {
    ensure(40)
    put(tr('CATATAN', 'NOTES'), M, 8, bold, muted)
    y -= 14
    para(d.notes, M, W - M * 2, 9, font, muted)
    y -= 6
  }
  if (d.signer.trim()) {
    ensure(90)
    y -= 10
    const x = W - M - 170
    put(d.seller.name, x, 9, font, muted)
    y -= 56
    put(d.signer, x, 10, bold)
  }

  doc.setTitle(`Invoice ${d.number}`)
  doc.setProducer('toowl')
  const bytes = await doc.save()
  return new Blob([bytes as BlobPart], { type: 'application/pdf' })
}

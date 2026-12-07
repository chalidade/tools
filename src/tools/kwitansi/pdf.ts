// Draws the receipt / invoice with pdf-lib (a dynamic import, loaded when
// "Unduh PDF" is pressed). A4, built-in Helvetica, nothing leaves the device.

import { getLang, locale, tr } from '@/lib/i18n'
import { parseNumber, toWords } from '@/tools/terbilang/terbilang'
import { totals, wrapText, type Item } from './doc'

export interface DocData {
  mode: 'kwitansi' | 'invoice'
  number: string
  /** yyyy-mm-dd */
  date: string
  fromName: string
  fromAddress: string
  toName: string
  toAddress: string
  /** Receipt: what the payment is for. */
  purpose: string
  /** Receipt: the amount, digits. */
  amount: number
  items: Item[]
  discount: number
  taxPercent: number
  notes: string
  place: string
  signer: string
  /** Invoice: logo as a PNG/JPEG data URL. */
  logo?: string
  /** Invoice: due date, yyyy-mm-dd. */
  dueDate?: string
  /** Invoice: down payment already received, whole units. */
  downPayment?: number
  /** Invoice: how to pay (bank, account number, holder). */
  payment?: string
  /** Invoice: QRIS or other payment QR as a PNG/JPEG data URL. */
  qris?: string
  /** Invoice: ISO 4217 code; default IDR. Amounts are whole units. */
  currency?: string
}

export const rupiahText = (n: number) => 'Rp ' + new Intl.NumberFormat(locale()).format(n)

export const amountWords = (n: number) => toWords(parseNumber(String(n))!, { lang: getLang(), currency: true, case: 'sentence' })

/** Money in the document's currency: "Rp 1.250.000", or e.g. "US$1,250" for others (whole units). */
export function moneyText(n: number, currency = 'IDR') {
  if (currency === 'IDR') return rupiahText(n)
  try {
    return new Intl.NumberFormat(locale(), { style: 'currency', currency, maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(n)
  } catch {
    return `${currency} ${new Intl.NumberFormat(locale()).format(n)}`
  }
}

/** The amount in words; for currencies other than rupiah the number is spelled out and the code follows. */
export function moneyWords(n: number, currency = 'IDR') {
  if (currency === 'IDR') return amountWords(n)
  return `${toWords(parseNumber(String(n))!, { lang: getLang(), currency: false, case: 'sentence' })} (${currency})`
}

/** Amount still owed on an invoice after the down payment. */
export function amountDue(total: number, downPayment = 0) {
  return Math.max(0, total - Math.max(0, Math.round(downPayment || 0)))
}

/** "INV-2026-007" → "INV-2026-008": the last run of digits goes up by one, keeping its width. */
export function nextNumber(n: string) {
  const m = /(\d+)(?!.*\d)/.exec(n)
  if (!m) return n ? `${n}-2` : '001'
  const next = String(Number(m[1]) + 1).padStart(m[1].length, '0')
  return n.slice(0, m.index) + next + n.slice(m.index + m[1].length)
}

function dataUrlBytes(url: string) {
  const comma = url.indexOf(',')
  const bin = atob(url.slice(comma + 1))
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return { bytes: out, png: url.slice(0, comma).includes('png') }
}

const longDate = (iso: string) => {
  const d = new Date(iso + 'T00:00:00')
  return isNaN(+d) ? iso : d.toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' })
}

export async function buildPdf(d: DocData): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const known = new Set(font.getCharacterSet())
  // Standard fonts hold only Latin-1-ish characters; anything else becomes "?".
  const clean = (s: string) => [...s.replace(/[\t\r]/g, ' ')].map((c) => (c === '\n' || known.has(c.codePointAt(0)!) ? c : '?')).join('')

  const W = 595
  const H = 842
  const M = 48
  const ink = rgb(0.1, 0.1, 0.12)
  const muted = rgb(0.4, 0.4, 0.45)
  const line = rgb(0.8, 0.8, 0.84)
  let page = doc.addPage([W, H])
  let y = H - M
  const inv = d.mode === 'invoice'
  const cur = inv ? d.currency || 'IDR' : 'IDR'
  const money = (n: number) => moneyText(n, cur)
  const embed = async (url?: string) => {
    if (!url) return null
    try {
      const { bytes, png } = dataUrlBytes(url)
      return png ? await doc.embedPng(bytes) : await doc.embedJpg(bytes)
    } catch {
      return null
    }
  }
  const logo = inv ? await embed(d.logo) : null
  const qris = inv ? await embed(d.qris) : null

  const widthOf = (s: string, size: number, f = font) => f.widthOfTextAtSize(clean(s), size)
  const text = (s: string, x: number, size = 10, f = font, color = ink) => page.drawText(clean(s), { x, y, size, font: f, color })
  const right = (s: string, xr: number, size = 10, f = font) => text(s, xr - widthOf(s, size, f), size, f)
  const rule = (yy = y) => page.drawLine({ start: { x: M, y: yy }, end: { x: W - M, y: yy }, thickness: 0.6, color: line })
  const ensure = (need: number) => {
    if (y - need < M) {
      page = doc.addPage([W, H])
      y = H - M
    }
  }
  /** Wrapped paragraph; moves y down. */
  const paragraph = (s: string, x: number, max: number, size = 10, f = font, color = ink) => {
    for (const l of wrapText(clean(s), (t) => widthOf(t, size, f), max)) {
      ensure(size + 4)
      page.drawText(l, { x, y, size, font: f, color })
      y -= size + 4
    }
  }

  const signature = () => {
    ensure(110)
    y -= 16
    const x = W - M - 180
    text([d.place, longDate(d.date)].filter(Boolean).join(', '), x)
    y -= 70
    text(d.signer || '(                              )', x, 10, bold)
    y -= 14
  }

  // Header: sender on the left, document title on the right.
  const title = d.mode === 'kwitansi' ? tr('KWITANSI', 'RECEIPT') : tr('INVOICE', 'INVOICE')
  right(title, W - M, 22, bold)
  // A logo sits at the top left, the sender's name and address beside it.
  let fromX = M
  let logoBottom = y
  if (logo) {
    const k = Math.min(56 / logo.height, 120 / logo.width)
    const lw = logo.width * k
    const lh = logo.height * k
    page.drawImage(logo, { x: M, y: y + 16 - lh, width: lw, height: lh })
    fromX = M + lw + 12
    logoBottom = y + 16 - lh
  }
  text(d.fromName || ' ', fromX, 13, bold)
  y -= 16
  const top = y
  paragraph(d.fromAddress, fromX, 260, 9.5, font, muted)
  const after = Math.min(y, logoBottom - 4)
  y = top
  right(`${tr('No.', 'No.')} ${d.number}`, W - M, 10)
  y -= 14
  right(longDate(d.date), W - M, 10)
  if (inv && d.dueDate) {
    y -= 14
    right(`${tr('Jatuh tempo', 'Due')}: ${longDate(d.dueDate)}`, W - M, 10, bold)
  }
  y = Math.min(after, y) - 8
  rule()
  y -= 22

  if (d.mode === 'kwitansi') {
    const label = (l: string, v: string) => {
      text(l, M, 9, font, muted)
      y -= 14
      paragraph(v || '-', M, W - 2 * M, 12)
      y -= 8
    }
    label(tr('Telah terima dari', 'Received from'), d.toName)
    label(tr('Uang sejumlah', 'The sum of'), amountWords(d.amount))
    label(tr('Untuk pembayaran', 'For payment of'), d.purpose)
    y -= 6
    ensure(60)
    // The amount sits centred in its box: the box grows with long amounts
    // and the text shrinks only once the box reaches the full page width.
    const amount = rupiahText(d.amount)
    const pad = 14
    const boxH = 44
    let size = 18
    const maxText = W - 2 * M - 2 * pad
    if (widthOf(amount, size, bold) > maxText) size = Math.max(8, (size * maxText) / widthOf(amount, size, bold))
    const boxW = Math.max(230, widthOf(amount, size, bold) + 2 * pad)
    const boxTop = y + 6
    page.drawRectangle({ x: M, y: boxTop - boxH, width: boxW, height: boxH, borderColor: ink, borderWidth: 1 })
    // Digits have no descenders: centre on the cap height (Helvetica Bold 718/1000).
    const baseline = boxTop - boxH / 2 - (0.718 * size) / 2
    page.drawText(clean(amount), { x: M + pad, y: baseline, size, font: bold, color: ink })
    y = boxTop - boxH - 22
    if (d.notes.trim()) paragraph(d.notes, M, W - 2 * M, 9.5, font, muted)
    signature()
  } else {
    text(tr('Ditagihkan kepada', 'Bill to'), M, 9, font, muted)
    y -= 14
    text(d.toName || '-', M, 11, bold)
    y -= 14
    paragraph(d.toAddress, M, 300, 9.5, font, muted)
    y -= 14

    const colQty = 330
    const colPrice = 430
    const colAmt = W - M
    const head = () => {
      page.drawRectangle({ x: M, y: y - 6, width: W - 2 * M, height: 20, color: rgb(0.94, 0.94, 0.96) })
      text(tr('Item', 'Item'), M + 6, 9, bold)
      right(tr('Jml', 'Qty'), colQty, 9, bold)
      right(tr('Harga', 'Price'), colPrice, 9, bold)
      right(tr('Jumlah', 'Amount'), colAmt - 6, 9, bold)
      y -= 22
    }
    head()
    for (const it of d.items) {
      const lines = wrapText(clean(it.name || '-'), (s) => widthOf(s, 10), colQty - M - 70)
      ensure(lines.length * 14 + 10)
      if (y > H - M - 1) head()
      const yy = y
      lines.forEach((l, i) => page.drawText(l, { x: M + 6, y: yy - i * 14, size: 10, font, color: ink }))
      right(String(it.qty), colQty)
      right(money(it.price), colPrice)
      right(money(Math.round(it.qty * it.price)), colAmt - 6)
      y = yy - lines.length * 14 - 2
      rule(y + 8)
    }
    y -= 10
    const t = totals(d.items, d.discount, d.taxPercent)
    const row = (l: string, v: string, f = font, size = 10) => {
      ensure(20)
      text(l, 330, size, f)
      right(v, colAmt - 6, size, f)
      y -= size + 6
    }
    row('Subtotal', money(t.subtotal))
    if (t.discount) row(tr('Diskon', 'Discount'), '- ' + money(t.discount))
    if (t.tax) row(`${tr('Pajak', 'Tax')} ${d.taxPercent}%`, money(t.tax))
    row('Total', money(t.total), bold, 12)
    const due = amountDue(t.total, d.downPayment)
    if (d.downPayment) {
      row(tr('Uang muka', 'Down payment'), '- ' + money(Math.min(t.total, Math.round(d.downPayment))))
      row(tr('Sisa tagihan', 'Balance due'), money(due), bold, 12)
    }
    y -= 6
    text(tr('Terbilang', 'In words'), M, 9, font, muted)
    y -= 14
    paragraph(moneyWords(due, cur), M, W - 2 * M, 10.5, bold)
    if (d.payment?.trim() || qris) {
      y -= 8
      const qSize = 100
      ensure(qris ? qSize + 30 : 40)
      text(tr('Pembayaran', 'Payment'), M, 9, font, muted)
      y -= 14
      const startY = y
      if (d.payment?.trim()) paragraph(d.payment, M, qris ? W - 2 * M - qSize - 20 : W - 2 * M, 10)
      if (qris) {
        const k = Math.min(qSize / qris.width, qSize / qris.height)
        page.drawImage(qris, { x: W - M - qris.width * k, y: startY + 10 - qris.height * k, width: qris.width * k, height: qris.height * k })
        y = Math.min(y, startY + 10 - qris.height * k - 6)
      }
    }
    if (d.notes.trim()) {
      y -= 8
      text(tr('Catatan', 'Notes'), M, 9, font, muted)
      y -= 14
      paragraph(d.notes, M, W - 2 * M, 10)
    }
    signature()
  }

  const bytes = await doc.save()
  return new Blob([bytes as BlobPart], { type: 'application/pdf' })
}

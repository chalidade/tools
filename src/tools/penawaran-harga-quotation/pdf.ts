// The quotation as an A4 PDF, drawn with pdf-lib (loaded on demand) in the
// built-in Helvetica. Nothing leaves the device.

import { locale, tr } from '@/lib/i18n'
import { wrapText } from '@/tools/kwitansi/doc'
import type { Totals, Vat } from './quote'

export interface QuoteDoc {
  number: string
  date: string
  validUntil: string
  company: { name: string; address: string; contact: string; logo?: string }
  to: { name: string; attn: string; address: string }
  subject: string
  intro: string
  lines: { name: string; desc: string; qty: number; unit: string; price: number; disc: number }[]
  totals: Totals
  discountLabel: string
  vat: Vat
  terms: string
  place: string
  signer: string
  signerTitle: string
}

const longDate = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`)
  return isNaN(+d) ? iso : d.toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' })
}
const money = (n: number) => `Rp ${Math.round(n).toLocaleString(locale())}`

function dataUrlBytes(url: string) {
  const comma = url.indexOf(',')
  const bin = atob(url.slice(comma + 1))
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return { bytes: out, png: url.slice(0, comma).includes('png') }
}

export async function quotePdf(d: QuoteDoc): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const known = new Set(font.getCharacterSet())
  const clean = (s: string) => [...s.replace(/[\t\r]/g, ' ')].map((c) => (c === '\n' || known.has(c.codePointAt(0)!) ? c : '?')).join('')
  const W = 595
  const H = 842
  const M = 44
  const ink = rgb(0.1, 0.1, 0.12)
  const muted = rgb(0.42, 0.42, 0.47)
  const line = rgb(0.82, 0.82, 0.86)
  let page = doc.addPage([W, H])
  let y = H - M
  const widthOf = (s: string, size: number, f = font) => f.widthOfTextAtSize(clean(s), size)
  const text = (s: string, x: number, size = 9.5, f = font, color = ink) => page.drawText(clean(s), { x, y, size, font: f, color })
  const right = (s: string, xr: number, size = 9.5, f = font, color = ink) => text(s, xr - widthOf(s, size, f), size, f, color)
  const rule = (yy = y, thick = 0.6) => page.drawLine({ start: { x: M, y: yy }, end: { x: W - M, y: yy }, thickness: thick, color: line })
  const ensure = (need: number) => {
    if (y - need < M) {
      page = doc.addPage([W, H])
      y = H - M
      return true
    }
    return false
  }
  const para = (s: string, x: number, max: number, size = 9.5, f = font, color = ink) => {
    for (const l of wrapText(clean(s), (v) => widthOf(v, size, f), max)) {
      ensure(size + 4)
      page.drawText(l, { x, y, size, font: f, color })
      y -= size + 4
    }
  }

  // Letterhead.
  let x0 = M
  let logoBottom = y
  if (d.company.logo) {
    try {
      const { bytes, png } = dataUrlBytes(d.company.logo)
      const img = png ? await doc.embedPng(bytes) : await doc.embedJpg(bytes)
      const k = Math.min(52 / img.height, 110 / img.width)
      page.drawImage(img, { x: M, y: y + 12 - img.height * k, width: img.width * k, height: img.height * k })
      x0 = M + img.width * k + 12
      logoBottom = y + 12 - img.height * k
    } catch {
      /* unreadable logo: skip it */
    }
  }
  text(d.company.name || ' ', x0, 14, bold)
  y -= 15
  para(d.company.address, x0, 300, 9, font, muted)
  if (d.company.contact) para(d.company.contact, x0, 300, 9, font, muted)
  const headBottom = y
  y = H - M
  right(tr('PENAWARAN HARGA', 'QUOTATION'), W - M, 17, bold)
  y -= 18
  right(`${tr('No.', 'No.')} ${d.number}`, W - M, 9.5)
  y -= 13
  right(`${tr('Tanggal', 'Date')}: ${longDate(d.date)}`, W - M, 9.5)
  if (d.validUntil) {
    y -= 13
    right(`${tr('Berlaku s.d.', 'Valid until')}: ${longDate(d.validUntil)}`, W - M, 9.5, bold)
  }
  y = Math.min(y, headBottom, logoBottom) - 10
  rule(y, 1.2)
  y -= 20

  text(tr('Kepada Yth.', 'To'), M, 9, font, muted)
  y -= 13
  text(d.to.name || '-', M, 11, bold)
  y -= 13
  if (d.to.attn) {
    text(`${tr('Up.', 'Attn.')} ${d.to.attn}`, M, 9.5)
    y -= 13
  }
  para(d.to.address, M, 300, 9, font, muted)
  y -= 6
  if (d.subject) {
    text(`${tr('Perihal', 'Subject')}: ${d.subject}`, M, 10, bold)
    y -= 16
  }
  if (d.intro) {
    para(d.intro, M, W - 2 * M, 9.5)
    y -= 6
  }

  // Item table.
  const cNo = M + 4
  const cItem = M + 26
  const cQty = 330
  const cPrice = 420
  const cDisc = 462
  const cAmt = W - M - 4
  const head = () => {
    page.drawRectangle({ x: M, y: y - 6, width: W - 2 * M, height: 20, color: rgb(0.93, 0.93, 0.95) })
    text(tr('No', 'No'), cNo, 8.5, bold)
    text(tr('Uraian', 'Description'), cItem, 8.5, bold)
    right(tr('Jumlah', 'Qty'), cQty, 8.5, bold)
    right(tr('Harga satuan', 'Unit price'), cPrice, 8.5, bold)
    right(tr('Disk.', 'Disc.'), cDisc, 8.5, bold)
    right(tr('Total', 'Amount'), cAmt, 8.5, bold)
    y -= 22
  }
  head()
  d.lines.forEach((l, i) => {
    const nameLines = wrapText(clean(l.name || '-'), (v) => widthOf(v, 9.5, bold), cQty - cItem - 50)
    const descLines = l.desc ? wrapText(clean(l.desc), (v) => widthOf(v, 8.5), cQty - cItem - 50) : []
    const need = nameLines.length * 13 + descLines.length * 11 + 8
    if (ensure(need)) head()
    const top = y
    text(String(i + 1), cNo, 9.5)
    nameLines.forEach((s, k) => page.drawText(s, { x: cItem, y: top - k * 13, size: 9.5, font: bold, color: ink }))
    descLines.forEach((s, k) => page.drawText(s, { x: cItem, y: top - nameLines.length * 13 - k * 11, size: 8.5, font, color: muted }))
    right(`${l.qty.toLocaleString(locale())} ${l.unit}`.trim(), cQty)
    right(money(l.price), cPrice)
    right(l.disc ? `${l.disc}%` : '-', cDisc)
    right(money(d.totals.lines[i]), cAmt)
    y = top - nameLines.length * 13 - descLines.length * 11 - 2
    rule(y + 8)
  })
  y -= 8

  const row = (label: string, v: string, f = font, size = 9.5) => {
    ensure(18)
    text(label, 340, size, f)
    right(v, cAmt, size, f)
    y -= size + 6
  }
  const t = d.totals
  row('Subtotal', money(t.subtotal))
  if (t.discount) row(d.discountLabel, `- ${money(t.discount)}`)
  if (d.vat !== 'none') {
    if (d.vat === 'ppn11') row(tr('DPP nilai lain (11/12)', 'VAT base (11/12)'), money(t.dpp), font, 8.5)
    row(tr('PPN 12%', 'VAT 12%'), money(t.vat))
  }
  rule(y + 10)
  row(tr('TOTAL', 'TOTAL'), money(t.total), bold, 11.5)
  y -= 8

  if (d.terms.trim()) {
    ensure(40)
    text(tr('Syarat & ketentuan', 'Terms & conditions'), M, 9, bold)
    y -= 13
    para(d.terms, M, W - 2 * M, 9)
  }
  ensure(110)
  y -= 18
  text(tr('Demikian penawaran ini kami sampaikan. Atas perhatian dan kerja samanya kami ucapkan terima kasih.', 'Thank you for your consideration; we look forward to working with you.'), M, 9.5)
  y -= 26
  const sx = W - M - 190
  text([d.place, longDate(d.date)].filter(Boolean).join(', '), sx)
  y -= 13
  text(tr('Hormat kami,', 'Sincerely,'), sx)
  y -= 62
  text(d.signer || '(                              )', sx, 10, bold)
  if (d.signerTitle) {
    y -= 13
    text(d.signerTitle, sx, 9, font, muted)
  }

  const bytes = await doc.save()
  return new Blob([bytes as BlobPart], { type: 'application/pdf' })
}

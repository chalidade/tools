// The Reimburse / Perjalanan Dinas PDF (pdf-lib): a recap page — header,
// expense table, category totals, amount in words, advance and balance,
// signature boxes — followed by one page per receipt photo.

import { tr } from '@/lib/i18n'
import { winAnsi, wrapLines } from '@/lib/bulk'
import { parseNumber, toWords } from '@/tools/terbilang/terbilang'
import { CATEGORIES, byCategory, settlement, sortRows, totalOf, type Expense } from './calc'

export interface Header {
  kind: 'reimburse' | 'dinas'
  company: string
  name: string
  position: string
  division: string
  purpose: string
  date: string
  /** Trip only. */
  destination: string
  from: string
  to: string
  days: number
  advance: number
  approver: string
  finance: string
}

export interface Receipt {
  bytes: Uint8Array
  width: number
  height: number
}

const rp = (n: number) => 'Rp ' + Math.round(n).toLocaleString('id-ID')
const catName = (k: string) => {
  const c = CATEGORIES.find((x) => x[0] === k)
  return c ? tr(c[1], c[2]) : k
}

export function dateText(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return ''
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toLocaleDateString(tr('id-ID', 'en-GB'), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

export async function buildPdf(h: Header, rows: Expense[], receipts: Receipt[]): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const W = 595.28
  const H = 841.89
  const M = 44
  const ink = rgb(0.1, 0.1, 0.1)
  const soft = rgb(0.45, 0.45, 0.45)
  const line = rgb(0.75, 0.75, 0.75)
  let page = doc.addPage([W, H])
  let y = H - M

  const draw = (t: string, x: number, size = 9.5, f = font, color = ink) => page.drawText(winAnsi(t), { x, y, size, font: f, color })
  const right = (t: string, xr: number, size = 9.5, f = font) => page.drawText(winAnsi(t), { x: xr - f.widthOfTextAtSize(winAnsi(t), size), y, size, font: f, color: ink })
  const rule = (yy = y, c = line) => page.drawLine({ start: { x: M, y: yy }, end: { x: W - M, y: yy }, thickness: 0.6, color: c })
  const need = (hh: number) => {
    if (y - hh < M + 20) {
      page = doc.addPage([W, H])
      y = H - M
    }
  }

  if (h.company) {
    draw(h.company, M, 10, bold, soft)
    y -= 16
  }
  draw(h.kind === 'dinas' ? tr('FORM PERJALANAN DINAS', 'BUSINESS TRIP EXPENSE FORM') : tr('FORM REIMBURSE BIAYA', 'EXPENSE REIMBURSEMENT FORM'), M, 16, bold)
  y -= 24

  const meta: [string, string][] = [
    [tr('Nama', 'Name'), h.name],
    [tr('Jabatan', 'Position'), h.position],
    [tr('Divisi', 'Division'), h.division],
    [tr('Tanggal pengajuan', 'Date'), dateText(h.date)],
    [tr('Keperluan', 'Purpose'), h.purpose],
  ]
  if (h.kind === 'dinas') {
    meta.push([tr('Tujuan', 'Destination'), h.destination])
    meta.push([tr('Periode', 'Period'), h.from && h.to ? `${dateText(h.from)} – ${dateText(h.to)} (${h.days} ${tr('hari', 'days')})` : ''])
  }
  for (const [k, v] of meta) {
    if (!v) continue
    const lines = wrapLines(font, winAnsi(v), 9.5, W - 2 * M - 110)
    draw(k, M, 9.5, font, soft)
    for (const l of lines) {
      page.drawText(l, { x: M + 110, y, size: 9.5, font, color: ink })
      y -= 13
    }
    if (!lines.length) y -= 13
  }
  y -= 8

  // Table
  const cols = { no: M, date: M + 22, cat: M + 92, note: M + 170, amt: W - M }
  const head = () => {
    rule(y + 12, ink)
    draw('No', cols.no, 8.5, bold)
    draw(tr('Tanggal', 'Date'), cols.date, 8.5, bold)
    draw(tr('Kategori', 'Category'), cols.cat, 8.5, bold)
    draw(tr('Keterangan', 'Description'), cols.note, 8.5, bold)
    right(tr('Jumlah', 'Amount'), cols.amt, 8.5, bold)
    y -= 6
    rule(y)
    y -= 13
  }
  need(60)
  head()
  const sorted = sortRows(rows)
  let n = 0
  for (const r of sorted) {
    n++
    const noteW = cols.amt - 80 - cols.note
    const lines = wrapLines(font, winAnsi(r.note + (r.receipt >= 0 ? `  [${tr('lamp.', 'att.')} ${r.receipt + 1}]` : '')), 9, noteW)
    const hh = Math.max(1, lines.length) * 12 + 3
    if (y - hh < M + 20) {
      need(1e9)
      head()
    }
    draw(String(n), cols.no, 9)
    draw(dateText(r.date) || '-', cols.date, 9)
    draw(catName(r.category), cols.cat, 9)
    lines.forEach((l, i) => page.drawText(l, { x: cols.note, y: y - i * 12, size: 9, font, color: ink }))
    right(rp(r.amount), cols.amt, 9)
    y -= hh
  }
  rule(y + 9, ink)
  y -= 6
  const total = totalOf(rows)
  draw(tr('TOTAL', 'TOTAL'), cols.note, 10.5, bold)
  right(rp(total), cols.amt, 10.5, bold)
  y -= 16
  if (h.advance > 0) {
    draw(tr('Uang muka diterima', 'Advance received'), cols.note, 9.5)
    right('- ' + rp(h.advance), cols.amt, 9.5)
    y -= 14
    const diff = settlement(total, h.advance)
    draw(diff >= 0 ? tr('Dibayarkan ke pemohon', 'To pay the claimant') : tr('Dikembalikan pemohon', 'To be returned by claimant'), cols.note, 10, bold)
    right(rp(Math.abs(diff)), cols.amt, 10, bold)
    y -= 16
  }
  const p = parseNumber(String(total))
  if (p) {
    const words = toWords(p, { lang: tr('id', 'en') as 'id' | 'en', currency: true, case: 'sentence' })
    for (const l of wrapLines(font, winAnsi(`${tr('Terbilang', 'In words')}: ${words}`), 9, W - 2 * M)) {
      draw(l, M, 9, font, soft)
      y -= 12
    }
  }
  y -= 6

  // Category totals
  const cats = byCategory(rows)
  if (cats.length > 1) {
    need(20 + cats.length * 12)
    draw(tr('Rekap per kategori', 'By category'), M, 9.5, bold)
    y -= 14
    for (const c of cats) {
      draw(`${catName(c.category)} (${c.count})`, M + 6, 9)
      right(rp(c.total), M + 230, 9)
      y -= 12
    }
    y -= 6
  }

  // Signatures
  need(120)
  y -= 14
  const boxW = (W - 2 * M - 24) / 3
  const sig: [string, string][] = [
    [tr('Pemohon', 'Claimant'), h.name],
    [tr('Atasan', 'Approver'), h.approver],
    [tr('Keuangan', 'Finance'), h.finance],
  ]
  sig.forEach(([role, who], i) => {
    const x = M + i * (boxW + 12)
    page.drawText(role, { x, y, size: 9, font: bold, color: ink })
    page.drawRectangle({ x, y: y - 74, width: boxW, height: 64, borderColor: line, borderWidth: 0.7 })
    page.drawLine({ start: { x: x + 8, y: y - 100 }, end: { x: x + boxW - 8, y: y - 100 }, thickness: 0.5, color: soft })
    page.drawText(winAnsi(who || ''), { x: x + 8, y: y - 110, size: 8.5, font, color: soft })
  })
  y -= 120

  // Receipt pages
  for (const [i, r] of receipts.entries()) {
    const pg = doc.addPage([W, H])
    const owner = rows.find((x) => x.receipt === i)
    const cap = `${tr('Lampiran', 'Attachment')} ${i + 1}` + (owner ? ` — ${owner.note || catName(owner.category)} — ${rp(owner.amount)}` : '')
    pg.drawText(winAnsi(cap).slice(0, 90), { x: M, y: H - M, size: 10, font: bold, color: ink })
    const img = r.bytes[0] === 0x89 ? await doc.embedPng(r.bytes) : await doc.embedJpg(r.bytes)
    const maxW = W - 2 * M
    const maxH = H - 2 * M - 24
    const k = Math.min(maxW / r.width, maxH / r.height, 1.2)
    pg.drawImage(img, { x: M, y: H - M - 16 - r.height * k, width: r.width * k, height: r.height * k })
  }
  return doc.save()
}

// Pay-slip maths and drawing. Columns of the sheet are matched to fields by
// their titles (aliases below), so a company can keep its own Excel layout.

import type { PDFDocument, PDFFont, PDFPage } from 'pdf-lib'
import { winAnsi, wrapLines } from '@/lib/bulk'
import { netSalary } from '@/tools/gaji-bersih/payroll'
import { parseNumber as parseWords, toWords } from '@/tools/terbilang/terbilang.ts'

export type Row = Record<string, string>

export const FIELDS = [
  { key: 'name', id: 'Nama', en: 'Name', aliases: ['nama', 'nama karyawan', 'name', 'employee'] },
  { key: 'empId', id: 'NIK / ID', en: 'Employee ID', aliases: ['nik', 'id', 'nip', 'no karyawan', 'employee id', 'id karyawan'] },
  { key: 'position', id: 'Jabatan', en: 'Position', aliases: ['jabatan', 'posisi', 'position', 'title'] },
  { key: 'base', id: 'Gaji pokok', en: 'Base salary', aliases: ['gaji pokok', 'gaji', 'pokok', 'base salary', 'salary'] },
  { key: 'fixed', id: 'Tunjangan tetap', en: 'Fixed allowance', aliases: ['tunjangan tetap', 'tunjangan', 'fixed allowance', 'allowance'] },
  { key: 'other', id: 'Tunjangan lain', en: 'Other allowance', aliases: ['tunjangan lain', 'tunjangan tidak tetap', 'transport', 'uang makan', 'other allowance'] },
  { key: 'overtime', id: 'Lembur', en: 'Overtime', aliases: ['lembur', 'overtime'] },
  { key: 'bonus', id: 'Bonus', en: 'Bonus', aliases: ['bonus', 'thr', 'insentif'] },
  { key: 'deduct', id: 'Potongan lain', en: 'Other deductions', aliases: ['potongan lain', 'potongan', 'kasbon', 'other deductions', 'deduction'] },
  { key: 'married', id: 'Status (TK/K)', en: 'Status (TK/K)', aliases: ['status', 'status kawin', 'status ptkp', 'marital', 'ptkp'] },
  { key: 'dependents', id: 'Tanggungan', en: 'Dependents', aliases: ['tanggungan', 'anak', 'dependents', 'jumlah tanggungan'] },
  { key: 'bpjs', id: 'BPJS (ya/tidak)', en: 'BPJS (yes/no)', aliases: ['bpjs', 'ikut bpjs'] },
  { key: 'pph', id: 'PPh 21 (kosong = hitung)', en: 'PPh 21 (empty = compute)', aliases: ['pph 21', 'pph21', 'pph', 'pajak', 'tax'] },
  { key: 'password', id: 'Kata sandi PDF', en: 'PDF password', aliases: ['password', 'kata sandi', 'sandi', 'pdf password'] },
] as const

export type FieldKey = (typeof FIELDS)[number]['key']
export type Mapping = Record<FieldKey, string>

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/** Picks, for each field, the sheet column whose title equals one of its aliases ('' = none). */
export function autoMap(headers: string[]): Mapping {
  const out = {} as Mapping
  const used = new Set<string>()
  for (const f of FIELDS) {
    const hit = headers.find((h) => !used.has(h) && (f.aliases as readonly string[]).includes(norm(h)))
    out[f.key] = hit ?? ''
    if (hit) used.add(hit)
  }
  return out
}

/** "1.500.000", "1,500,000", "Rp 2.000.000,50" → number; empty or junk → 0. */
export function money(s: string | undefined): number {
  if (!s) return 0
  const p = parseWords(s.replace(/rp\.?/i, '').trim())
  if (!p) return 0
  const n = Number(p.int + (p.frac ? `.${p.frac}` : ''))
  return p.negative ? -n : n
}

const yes = (s: string) => /^(y|ya|yes|true|1|ikut|x|✓)$/i.test(s.trim())

export interface Slip {
  name: string
  empId: string
  position: string
  earnings: { label: string; amount: number }[]
  deductions: { label: string; amount: number }[]
  totalEarnings: number
  totalDeductions: number
  net: number
  taxFromSheet: boolean
}

export function computeSlip(row: Row, m: Mapping, labels: { base: string; fixed: string; other: string; overtime: string; bonus: string; kes: string; jht: string; jp: string; pph: string; deduct: string }): Slip {
  const get = (k: FieldKey) => (m[k] ? (row[m[k]] ?? '').trim() : '')
  const earnings = [
    { label: labels.base, amount: money(get('base')) },
    { label: labels.fixed, amount: money(get('fixed')) },
    { label: labels.other, amount: money(get('other')) },
    { label: labels.overtime, amount: money(get('overtime')) },
    { label: labels.bonus, amount: money(get('bonus')) },
  ].filter((e) => e.amount !== 0)
  const totalEarnings = earnings.reduce((s, e) => s + e.amount, 0)
  const status = get('married').toUpperCase()
  const bpjsCell = get('bpjs')
  const r = netSalary({
    gross: totalEarnings,
    married: status.startsWith('K'),
    dependents: Math.floor(money(get('dependents')) || (/\d/.exec(status) ? Number(/\d/.exec(status)![0]) : 0)),
    bpjs: m.bpjs ? yes(bpjsCell) : false,
  })
  const taxFromSheet = get('pph') !== ''
  const tax = taxFromSheet ? money(get('pph')) : Math.round(r.taxMonth)
  const deductions = [
    { label: labels.kes, amount: Math.round(r.kesEmployee) },
    { label: labels.jht, amount: Math.round(r.jhtEmployee) },
    { label: labels.jp, amount: Math.round(r.jpEmployee) },
    { label: labels.pph, amount: tax },
    { label: labels.deduct, amount: money(get('deduct')) },
  ].filter((d) => d.amount !== 0)
  const totalDeductions = deductions.reduce((s, d) => s + d.amount, 0)
  return {
    name: get('name'),
    empId: get('empId'),
    position: get('position'),
    earnings,
    deductions,
    totalEarnings,
    totalDeductions,
    net: totalEarnings - totalDeductions,
    taxFromSheet,
  }
}

export interface Company {
  name: string
  address: string
  period: string
  place: string
  signer: string
  signerTitle: string
  logo: { bytes: Uint8Array; width: number; height: number } | null
  lang: 'id' | 'en'
}

const rupiah = (n: number) => `Rp ${Math.round(n).toLocaleString('id-ID')}`

export function wordsOf(n: number, lang: 'id' | 'en') {
  const p = parseWords(String(Math.max(0, Math.round(n))))
  if (!p) return ''
  const s = toWords(p, { lang, currency: true, case: 'sentence' })
  return s
}

const T = {
  id: { title: 'SLIP GAJI', period: 'Periode', name: 'Nama', id: 'NIK / ID', pos: 'Jabatan', earn: 'PENDAPATAN', ded: 'POTONGAN', totE: 'Total pendapatan', totD: 'Total potongan', net: 'GAJI BERSIH DITERIMA', words: 'Terbilang', note: 'PPh 21 dihitung dengan rata-rata tahunan (estimasi) bila tidak diisi dari data.' },
  en: { title: 'PAYSLIP', period: 'Period', name: 'Name', id: 'Employee ID', pos: 'Position', earn: 'EARNINGS', ded: 'DEDUCTIONS', totE: 'Total earnings', totD: 'Total deductions', net: 'NET PAY', words: 'In words', note: 'PPh 21 is an annualised estimate when it is not filled in the data.' },
}

async function drawSlip(doc: PDFDocument, page: PDFPage, fonts: { r: PDFFont; b: PDFFont }, c: Company, s: Slip, logo: Awaited<ReturnType<PDFDocument['embedPng']>> | null) {
  const { rgb } = await import('pdf-lib')
  const tx = T[c.lang]
  const W = 595.28
  const H = 841.89
  const L = 50
  const R = W - 50
  const dark = rgb(0.1, 0.1, 0.1)
  const grey = rgb(0.4, 0.4, 0.4)
  const text = (t: string, x: number, y: number, size = 10, bold = false, align: 'l' | 'r' = 'l', color = dark) => {
    const str = winAnsi(t)
    const f = bold ? fonts.b : fonts.r
    page.drawText(str, { x: align === 'r' ? x - f.widthOfTextAtSize(str, size) : x, y, size, font: f, color })
  }
  let y = H - 60
  let textX = L
  if (logo) {
    const h = 44
    const w = Math.min(120, (logo.width / logo.height) * h)
    page.drawImage(logo, { x: L, y: y - h + 12, width: w, height: (w * logo.height) / logo.width })
    textX = L + w + 12
  }
  text(c.name, textX, y, 15, true)
  const addr = wrapLines(fonts.r, winAnsi(c.address), 9, R - textX)
  addr.slice(0, 3).forEach((ln, i) => text(ln, textX, y - 15 - i * 11, 9, false, 'l', grey))
  y -= 62
  page.drawLine({ start: { x: L, y }, end: { x: R, y }, thickness: 1.2, color: dark })
  y -= 28
  text(tx.title, W / 2 - fonts.b.widthOfTextAtSize(tx.title, 14) / 2, y, 14, true)
  y -= 16
  const per = `${tx.period}: ${c.period}`
  text(per, W / 2 - fonts.r.widthOfTextAtSize(winAnsi(per), 10) / 2, y, 10, false, 'l', grey)
  y -= 30
  for (const [label, value] of [[tx.name, s.name], [tx.id, s.empId], [tx.pos, s.position]] as const) {
    if (!value) continue
    text(label, L, y, 10, false, 'l', grey)
    text(`: ${value}`, L + 90, y, 10, true)
    y -= 15
  }
  y -= 12
  const mid = W / 2
  const colW = mid - L - 12
  const header = (label: string, x: number) => {
    page.drawRectangle({ x, y: y - 5, width: colW, height: 18, color: rgb(0.92, 0.92, 0.92) })
    text(label, x + 6, y, 9.5, true)
  }
  header(tx.earn, L)
  header(tx.ded, mid + 12)
  y -= 22
  const rows = Math.max(s.earnings.length, s.deductions.length, 1)
  for (let i = 0; i < rows; i++) {
    const e = s.earnings[i]
    const d = s.deductions[i]
    if (e) {
      text(e.label, L + 6, y)
      text(rupiah(e.amount), L + colW - 6, y, 10, false, 'r')
    }
    if (d) {
      text(d.label, mid + 18, y)
      text(rupiah(d.amount), mid + 12 + colW - 6, y, 10, false, 'r')
    }
    y -= 16
  }
  y -= 4
  page.drawLine({ start: { x: L, y: y + 10 }, end: { x: L + colW, y: y + 10 }, thickness: 0.6, color: grey })
  page.drawLine({ start: { x: mid + 12, y: y + 10 }, end: { x: R, y: y + 10 }, thickness: 0.6, color: grey })
  text(tx.totE, L + 6, y - 4, 10, true)
  text(rupiah(s.totalEarnings), L + colW - 6, y - 4, 10, true, 'r')
  text(tx.totD, mid + 18, y - 4, 10, true)
  text(rupiah(s.totalDeductions), R - 6, y - 4, 10, true, 'r')
  y -= 34
  page.drawRectangle({ x: L, y: y - 8, width: R - L, height: 28, color: rgb(0.1, 0.1, 0.1) })
  page.drawText(winAnsi(tx.net), { x: L + 10, y: y + 2, size: 11, font: fonts.b, color: rgb(1, 1, 1) })
  const netStr = winAnsi(rupiah(s.net))
  page.drawText(netStr, { x: R - 10 - fonts.b.widthOfTextAtSize(netStr, 13), y: y + 1, size: 13, font: fonts.b, color: rgb(1, 1, 1) })
  y -= 26
  const words = `${tx.words}: ${wordsOf(s.net, c.lang)}`
  for (const ln of wrapLines(fonts.r, winAnsi(words), 9.5, R - L)) {
    text(ln, L, y, 9.5, false, 'l', grey)
    y -= 12
  }
  y -= 40
  const sx = R - 170
  text(`${c.place}`, sx, y, 10)
  y -= 70
  text(c.signer, sx, y, 10, true)
  page.drawLine({ start: { x: sx, y: y - 2 }, end: { x: sx + fonts.b.widthOfTextAtSize(winAnsi(c.signer), 10), y: y - 2 }, thickness: 0.6, color: dark })
  if (c.signerTitle) text(c.signerTitle, sx, y - 14, 9, false, 'l', grey)
  void doc
  text(tx.note, L, 40, 7.5, false, 'l', rgb(0.55, 0.55, 0.55))
}

export async function buildSlips(slips: Slip[], c: Company): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const fonts = { r: await doc.embedFont(StandardFonts.Helvetica), b: await doc.embedFont(StandardFonts.HelveticaBold) }
  const logo = c.logo ? await doc.embedPng(c.logo.bytes) : null
  for (const s of slips) await drawSlip(doc, doc.addPage([595.28, 841.89]), fonts, c, s, logo)
  return doc.save()
}

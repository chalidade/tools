// PDF (pdf-lib) and Excel (ExcelJS) output for Daftar Hadir & Jadwal Piket.
// Both libraries load only when a file is made.

import { locale, tr } from '@/lib/i18n'
import { wrapText } from '@/tools/kwitansi/doc'
import type { Shift } from './daftar'

export type Paper = 'a4' | 'f4' | 'letter'
const SIZES: Record<Paper, [number, number]> = { a4: [595, 842], f4: [609, 936], letter: [612, 792] }

export interface Header {
  title: string
  subtitle: string
  /** PNG/JPEG data URL or ''. */
  logo: string
  paper: Paper
  landscape: boolean
}

const dataBytes = (url: string) => Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0))
const dayLabel = (iso: string | null) => {
  if (!iso) return ''
  const d = new Date(iso + 'T00:00:00')
  return isNaN(+d) ? iso : d.toLocaleDateString(locale(), { day: 'numeric', month: 'short' })
}
export const DAY_NAMES = () => [tr('Minggu', 'Sunday'), tr('Senin', 'Monday'), tr('Selasa', 'Tuesday'), tr('Rabu', 'Wednesday'), tr('Kamis', 'Thursday'), tr('Jumat', 'Friday'), tr('Sabtu', 'Saturday')]

async function start(h: Header) {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const known = new Set(font.getCharacterSet())
  const clean = (s: string) => [...s.replace(/[\t\r\n]/g, ' ')].map((c) => (known.has(c.codePointAt(0)!) ? c : '?')).join('')
  let logo = null
  if (h.logo) {
    try {
      logo = h.logo.startsWith('data:image/png') ? await doc.embedPng(dataBytes(h.logo)) : await doc.embedJpg(dataBytes(h.logo))
    } catch {
      logo = null
    }
  }
  const [pw, ph] = SIZES[h.paper]
  const W = h.landscape ? ph : pw
  const H = h.landscape ? pw : ph
  const M = 36
  const ink = rgb(0.1, 0.1, 0.12)
  const line = rgb(0.55, 0.55, 0.6)
  const shade = rgb(0.94, 0.95, 0.94)
  /** A new page with the title block; returns the y where the table can start. */
  const newPage = () => {
    const page = doc.addPage([W, H])
    let y = H - M
    let x = M
    if (logo) {
      const k = Math.min(60 / logo.width, 40 / logo.height, 1)
      page.drawImage(logo, { x: M, y: y - logo.height * k + 4, width: logo.width * k, height: logo.height * k })
      x = M + logo.width * k + 12
    }
    const title = clean(h.title || '')
    page.drawText(title, { x, y: y - 12, size: 15, font: bold, color: ink })
    if (h.subtitle.trim()) page.drawText(clean(h.subtitle), { x, y: y - 28, size: 9.5, font, color: line })
    return { page, y: y - (logo ? 54 : 44) }
  }
  return { doc, font, bold, clean, rgb, W, H, M, ink, line, shade, newPage }
}

const done = async (doc: { save: () => Promise<Uint8Array> }) => new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' })

/** Attendance sheet: No, Nama and one column per date. Long lists/many dates continue on more pages. */
export async function attendancePdf(h: Header, names: string[], dates: (string | null)[]): Promise<Blob> {
  const g = await start(h)
  const rowH = 22
  const noW = 26
  const nameW = Math.min(200, Math.max(110, ...names.slice(0, 200).map((n) => g.font.widthOfTextAtSize(g.clean(n), 10) + 14)))
  const room = g.W - g.M * 2 - noW - nameW
  const perPage = Math.max(1, Math.min(14, Math.floor(room / 38)))
  const colW = room / Math.min(perPage, Math.max(1, dates.length))
  const chunks: (string | null)[][] = []
  for (let i = 0; i < Math.max(1, dates.length); i += perPage) chunks.push(dates.slice(i, i + perPage))

  for (const cols of chunks) {
    let state = g.newPage()
    let page = state.page
    let y = state.y
    const header = (yy: number) => {
      page.drawRectangle({ x: g.M, y: yy - rowH, width: noW + nameW + colW * cols.length, height: rowH, color: g.shade, borderColor: g.line, borderWidth: 0.6 })
      page.drawText('No', { x: g.M + 5, y: yy - 15, size: 9, font: g.bold, color: g.ink })
      page.drawText(tr('Nama', 'Name'), { x: g.M + noW + 6, y: yy - 15, size: 9, font: g.bold, color: g.ink })
      cols.forEach((d, i) => {
        const label = g.clean(dayLabel(d))
        page.drawRectangle({ x: g.M + noW + nameW + colW * i, y: yy - rowH, width: colW, height: rowH, borderColor: g.line, borderWidth: 0.6 })
        page.drawText(label, { x: g.M + noW + nameW + colW * i + (colW - g.bold.widthOfTextAtSize(label, 8)) / 2, y: yy - 15, size: 8, font: g.bold, color: g.ink })
      })
      return yy - rowH
    }
    y = header(y)
    names.forEach((n, idx) => {
      if (y - rowH < g.M) {
        state = g.newPage()
        page = state.page
        y = header(state.y)
      }
      page.drawRectangle({ x: g.M, y: y - rowH, width: noW, height: rowH, borderColor: g.line, borderWidth: 0.6 })
      page.drawRectangle({ x: g.M + noW, y: y - rowH, width: nameW, height: rowH, borderColor: g.line, borderWidth: 0.6 })
      page.drawText(String(idx + 1), { x: g.M + 5, y: y - 15, size: 9, font: g.font, color: g.ink })
      let label = g.clean(n)
      while (label.length > 1 && g.font.widthOfTextAtSize(label, 10) > nameW - 10) label = label.slice(0, -1)
      page.drawText(label, { x: g.M + noW + 6, y: y - 15, size: 10, font: g.font, color: g.ink })
      for (let i = 0; i < cols.length; i++) page.drawRectangle({ x: g.M + noW + nameW + colW * i, y: y - rowH, width: colW, height: rowH, borderColor: g.line, borderWidth: 0.6 })
      y -= rowH
    })
  }
  g.doc.setTitle(h.title || tr('Daftar hadir', 'Attendance'))
  return done(g.doc)
}

/** Duty roster: one row per week, one column per chosen weekday, names stacked in each cell. */
export async function rosterPdf(h: Header, shifts: Shift[], days: number[]): Promise<Blob> {
  const g = await start(h)
  const names = DAY_NAMES()
  const cols = [...new Set(shifts.map((s) => s.day))].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
  void days
  const weekW = 52
  const colW = (g.W - g.M * 2 - weekW) / Math.max(1, cols.length)
  const weeks = [...new Set(shifts.map((s) => s.week))]
  let { page, y } = g.newPage()
  const head = (yy: number) => {
    page.drawRectangle({ x: g.M, y: yy - 22, width: weekW + colW * cols.length, height: 22, color: g.shade, borderColor: g.line, borderWidth: 0.6 })
    page.drawText(tr('Minggu', 'Week'), { x: g.M + 5, y: yy - 15, size: 9, font: g.bold, color: g.ink })
    cols.forEach((d, i) => page.drawText(g.clean(names[d]), { x: g.M + weekW + colW * i + 6, y: yy - 15, size: 9, font: g.bold, color: g.ink }))
    return yy - 22
  }
  y = head(y)
  for (const w of weeks) {
    const cells = cols.map((d) => shifts.find((s) => s.week === w && s.day === d)?.names ?? [])
    const lines = cells.map((c) => c.flatMap((n) => wrapText(g.clean(n), (s) => g.font.widthOfTextAtSize(s, 10), colW - 12)))
    const h2 = Math.max(24, Math.max(...lines.map((l) => l.length)) * 13 + 10)
    if (y - h2 < g.M) {
      const s = g.newPage()
      page = s.page
      y = head(s.y)
    }
    page.drawRectangle({ x: g.M, y: y - h2, width: weekW, height: h2, borderColor: g.line, borderWidth: 0.6 })
    page.drawText(String(w), { x: g.M + 6, y: y - 16, size: 10, font: g.bold, color: g.ink })
    lines.forEach((l, i) => {
      page.drawRectangle({ x: g.M + weekW + colW * i, y: y - h2, width: colW, height: h2, borderColor: g.line, borderWidth: 0.6 })
      l.forEach((t, k) => page.drawText(t, { x: g.M + weekW + colW * i + 6, y: y - 16 - k * 13, size: 10, font: g.font, color: g.ink }))
    })
    y -= h2
  }
  g.doc.setTitle(h.title || tr('Jadwal piket', 'Duty roster'))
  return done(g.doc)
}

export async function attendanceXlsx(h: Header, names: string[], dates: (string | null)[]): Promise<Blob> {
  const { default: ExcelJS } = await import('exceljs')
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet(tr('Daftar hadir', 'Attendance').slice(0, 31))
  ws.addRow([h.title])
  ws.getRow(1).font = { bold: true, size: 14 }
  if (h.subtitle.trim()) ws.addRow([h.subtitle])
  ws.addRow([])
  const head = ws.addRow(['No', tr('Nama', 'Name'), ...dates.map((d) => dayLabel(d))])
  head.font = { bold: true }
  names.forEach((n, i) => ws.addRow([i + 1, n]))
  ws.getColumn(1).width = 6
  ws.getColumn(2).width = Math.min(40, Math.max(14, ...names.map((n) => n.length + 2)))
  for (let c = 3; c <= dates.length + 2; c++) ws.getColumn(c).width = 11
  const border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } } as const
  for (let r = head.number; r <= head.number + names.length; r++) for (let c = 1; c <= dates.length + 2; c++) ws.getCell(r, c).border = border
  return new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}

export async function rosterXlsx(h: Header, shifts: Shift[]): Promise<Blob> {
  const { default: ExcelJS } = await import('exceljs')
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet(tr('Jadwal piket', 'Duty roster').slice(0, 31))
  const names = DAY_NAMES()
  const cols = [...new Set(shifts.map((s) => s.day))].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
  ws.addRow([h.title])
  ws.getRow(1).font = { bold: true, size: 14 }
  if (h.subtitle.trim()) ws.addRow([h.subtitle])
  ws.addRow([])
  ws.addRow([tr('Minggu', 'Week'), ...cols.map((d) => names[d])]).font = { bold: true }
  for (const w of new Set(shifts.map((s) => s.week))) {
    const r = ws.addRow([w, ...cols.map((d) => (shifts.find((s) => s.week === w && s.day === d)?.names ?? []).join('\n'))])
    r.alignment = { wrapText: true, vertical: 'top' }
  }
  ws.getColumn(1).width = 9
  for (let c = 2; c <= cols.length + 1; c++) ws.getColumn(c).width = 24
  return new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}

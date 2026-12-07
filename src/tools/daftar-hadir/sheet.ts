// The attendance list / duty roster as a plain table, then written to PDF
// (pdf-lib, Helvetica) or Excel (exceljs). Both libraries load on demand.

import type { PaperSize } from 'exceljs'
import { tr } from '@/lib/i18n'

export interface Table {
  title: string
  subtitle: string
  /** PNG data URL. */
  logo?: string
  columns: { header: string; /** relative width */ w: number; align?: 'left' | 'center' }[]
  rows: string[][]
  /** Row height in pt (taller rows leave room for a signature). */
  rowHeight: number
  paper: Paper
  landscape: boolean
  /** Signature block under the table ("Mengetahui, …"). */
  signer?: string
}

export type Paper = 'a4' | 'f4' | 'letter'
const PAPER_PT: Record<Paper, [number, number]> = { a4: [595.28, 841.89], f4: [609.45, 935.43], letter: [612, 792] }

/** "Ani\nBudi; Citra" or CSV text → names. The first column of a CSV; a "nama"/"name" header row is skipped. */
export function parseNames(text: string): string[] {
  const rows = text
    .split(/\r?\n/)
    .map((l) => l.split(/[;,\t]/)[0].replace(/^"|"$/g, '').trim())
    .filter(Boolean)
  if (rows.length && /^(no\.?\s*)?(nama|name)$/i.test(rows[0])) rows.shift()
  return rows.map((n) => n.replace(/^\d+[.)]\s*/, ''))
}

/** Fisher–Yates with crypto randomness. */
export function shuffle<T>(list: T[]): T[] {
  const a = [...list]
  const r = new Uint32Array(1)
  for (let i = a.length - 1; i > 0; i--) {
    crypto.getRandomValues(r)
    const j = r[0] % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Splits names over days as evenly as possible (round-robin), in order or shuffled. */
export function roster(names: string[], days: number, random: boolean): string[][] {
  const list = random ? shuffle(names) : names
  const out: string[][] = Array.from({ length: days }, () => [])
  list.forEach((n, i) => out[i % days].push(n))
  return out
}

function dataUrlBytes(url: string) {
  const bin = atob(url.slice(url.indexOf(',') + 1))
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export async function tablePdf(t: Table): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const known = new Set(font.getCharacterSet())
  const clean = (s: string) => [...s.replace(/[\t\r\n]/g, ' ')].map((c) => (known.has(c.codePointAt(0)!) ? c : '?')).join('')
  const logo = t.logo ? await doc.embedPng(dataUrlBytes(t.logo)).catch(() => null) : null

  const [pw, ph] = PAPER_PT[t.paper]
  const W = t.landscape ? ph : pw
  const H = t.landscape ? pw : ph
  const M = 36
  const ink = rgb(0.1, 0.1, 0.12)
  const grid = rgb(0.55, 0.55, 0.6)
  const totalW = t.columns.reduce((s, c) => s + c.w, 0)
  const colW = t.columns.map((c) => ((W - 2 * M) * c.w) / totalW)
  const fit = (s: string, size: number, f: typeof font, max: number) => {
    let out = clean(s)
    while (out.length > 1 && f.widthOfTextAtSize(out, size) > max) out = out.slice(0, -2) + '…'
    return f.widthOfTextAtSize(out, size) > max ? '' : out
  }

  let page = doc.addPage([W, H])
  let y = H - M

  const header = (first: boolean) => {
    if (first) {
      let tx = M
      if (logo) {
        const k = 44 / logo.height
        page.drawImage(logo, { x: M, y: y - 44, width: logo.width * k, height: 44 })
        tx = M + logo.width * k + 12
      }
      const centre = (s: string, size: number, f: typeof font, yy: number) => {
        const str = fit(s, size, f, W - tx - M)
        const x = logo ? tx : (W - f.widthOfTextAtSize(str, size)) / 2
        page.drawText(str, { x, y: yy, size, font: f, color: ink })
      }
      centre(t.title || ' ', 15, bold, y - 16)
      if (t.subtitle.trim()) t.subtitle.split('\n').slice(0, 3).forEach((l, i) => centre(l, 10, font, y - 32 - i * 13))
      y -= Math.max(logo ? 52 : 0, 24 + (t.subtitle.trim() ? Math.min(3, t.subtitle.split('\n').length) * 13 + 8 : 0)) + 6
    }
    // Column headers.
    const hh = 20
    let x = M
    t.columns.forEach((c, i) => {
      page.drawRectangle({ x, y: y - hh, width: colW[i], height: hh, color: rgb(0.92, 0.92, 0.94), borderColor: grid, borderWidth: 0.6 })
      const s = fit(c.header, 8.5, bold, colW[i] - 6)
      page.drawText(s, { x: x + (colW[i] - bold.widthOfTextAtSize(s, 8.5)) / 2, y: y - 13.5, size: 8.5, font: bold, color: ink })
      x += colW[i]
    })
    y -= hh
  }

  header(true)
  for (const row of t.rows) {
    if (y - t.rowHeight < M) {
      page = doc.addPage([W, H])
      y = H - M
      header(false)
    }
    let x = M
    row.forEach((cell, i) => {
      page.drawRectangle({ x, y: y - t.rowHeight, width: colW[i], height: t.rowHeight, borderColor: grid, borderWidth: 0.6 })
      const s = fit(cell, 9.5, font, colW[i] - 8)
      const tx = t.columns[i].align === 'center' ? x + (colW[i] - font.widthOfTextAtSize(s, 9.5)) / 2 : x + 4
      page.drawText(s, { x: tx, y: y - t.rowHeight / 2 - 3.3, size: 9.5, font, color: ink })
      x += colW[i]
    })
    y -= t.rowHeight
  }

  if (t.signer?.trim()) {
    if (y - 100 < M) {
      page = doc.addPage([W, H])
      y = H - M
    }
    const x = W - M - 200
    page.drawText(clean(tr('Mengetahui,', 'Acknowledged by,')), { x, y: y - 24, size: 10, font, color: ink })
    page.drawText(clean(t.signer), { x, y: y - 94, size: 10, font: bold, color: ink })
  }

  return new Blob([new Uint8Array(await doc.save())], { type: 'application/pdf' })
}

export async function tableXlsx(t: Table): Promise<Blob> {
  const { default: ExcelJS } = await import('exceljs')
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet((t.title || tr('Daftar', 'List')).replace(/[\\/?*[\]:]/g, ' ').slice(0, 31), {
    pageSetup: { // Excel's own codes: 1 = Letter, 9 = A4 (F4 has none; A4 with fit-to-width is closest).
    paperSize: (t.paper === 'letter' ? 1 : 9) as unknown as PaperSize, orientation: t.landscape ? 'landscape' : 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  })
  const n = t.columns.length
  ws.mergeCells(1, 1, 1, n)
  ws.getCell(1, 1).value = t.title
  ws.getCell(1, 1).font = { bold: true, size: 14 }
  ws.getCell(1, 1).alignment = { horizontal: 'center' }
  let r = 2
  for (const line of t.subtitle.split('\n').filter((l) => l.trim())) {
    ws.mergeCells(r, 1, r, n)
    ws.getCell(r, 1).value = line
    ws.getCell(r, 1).alignment = { horizontal: 'center' }
    r++
  }
  r++
  const border = { style: 'thin' as const, color: { argb: 'FF888888' } }
  const box = { top: border, left: border, bottom: border, right: border }
  const head = ws.getRow(r)
  t.columns.forEach((c, i) => {
    const cell = head.getCell(i + 1)
    cell.value = c.header
    cell.font = { bold: true }
    cell.alignment = { horizontal: 'center', vertical: 'middle' }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEDEDF0' } }
    cell.border = box
    ws.getColumn(i + 1).width = Math.max(4, c.w * 2.2)
  })
  for (const row of t.rows) {
    r++
    const xr = ws.getRow(r)
    xr.height = t.rowHeight
    row.forEach((v, i) => {
      const cell = xr.getCell(i + 1)
      cell.value = v
      cell.border = box
      cell.alignment = { vertical: 'middle', horizontal: t.columns[i].align === 'center' ? 'center' : 'left' }
    })
  }
  const buf = await wb.xlsx.writeBuffer()
  return new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}

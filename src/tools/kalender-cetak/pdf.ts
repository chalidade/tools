// Vector PDF of a calendar year, drawn straight with jsPDF (selectable text,
// crisp at any print size). jsPDF is imported lazily.

import { tr } from '@/lib/i18n'
import { MONTHS, WEEKDAYS, monthCells, monthGrid, yearHolidays, type Cell, type Extras } from './calendar'

export interface PdfOpts {
  year: number
  scope: 'year' | 'months'
  size: 'a4' | 'a3'
  landscape: boolean
  mondayFirst: boolean
  extras: Extras
  title: string
  /** JPEG data URL of a logo/photo for the page header, if any, with its pixel size. */
  header?: { url: string; w: number; h: number }
  lang: 'id' | 'en'
}

const RED: [number, number, number] = [200, 30, 30]
const CUTI: [number, number, number] = [225, 120, 40]
const INK: [number, number, number] = [30, 30, 30]
const MUTED: [number, number, number] = [120, 120, 120]
const LINE: [number, number, number] = [210, 210, 210]

type Doc = InstanceType<Awaited<typeof import('jspdf')>['jsPDF']>

function colorOf(c: Cell): [number, number, number] {
  if (c.holiday) return c.cuti ? CUTI : RED
  return c.weekday === 0 ? RED : INK
}

/** Draws the header band (title + optional picture) and returns the y where content starts. */
function drawHeader(doc: Doc, o: PdfOpts, W: number, margin: number, title: string, sub: string) {
  const bandH = (o.size === 'a3' ? 26 : 20) * (o.header ? 1.5 : 1)
  let textX = margin
  if (o.header) {
    // Fit the picture inside a box of band height, keeping its proportions.
    const maxW = bandH * 2.2
    const k = Math.min(bandH / o.header.h, maxW / o.header.w)
    const w = o.header.w * k
    const h = o.header.h * k
    doc.addImage(o.header.url, 'JPEG', margin, margin, w, h)
    textX = margin + w + 6
  }
  doc.setTextColor(...INK)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(o.size === 'a3' ? 34 : 26)
  doc.text(title, textX, margin + bandH * 0.55)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(o.size === 'a3' ? 13 : 10)
  doc.setTextColor(...MUTED)
  if (sub) doc.text(sub, textX, margin + bandH * 0.9)
  doc.setDrawColor(...LINE)
  doc.line(margin, margin + bandH + 3, W - margin, margin + bandH + 3)
  return margin + bandH + 8
}

/** One month grid inside the box (x, y, w, h). `big` adds holiday text and small extras in each cell. */
function drawMonth(doc: Doc, o: PdfOpts, cells: Cell[], m: number, x: number, y: number, w: number, h: number, big: boolean) {
  const idx = o.lang === 'en' ? 1 : 0
  const rows = monthGrid(cells, o.mondayFirst)
  const days = o.mondayFirst ? [...WEEKDAYS.slice(1), WEEKDAYS[0]] : WEEKDAYS
  const cw = w / 7
  const titleH = big ? h * 0.07 : h * 0.14
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(big ? 20 : Math.min(13, w / 7.5))
  doc.setTextColor(...INK)
  doc.text(MONTHS[m - 1][idx] + (big ? ` ${o.year}` : ''), x, y + titleH * 0.7)
  const headY = y + titleH
  const headH = big ? h * 0.045 : h * 0.11
  doc.setFontSize(big ? 10 : Math.min(8, cw / 2.2))
  days.forEach((d, i) => {
    const isSun = (o.mondayFirst ? i === 6 : i === 0)
    doc.setTextColor(...(isSun ? RED : MUTED))
    doc.text(d[idx], x + i * cw + cw / 2, headY + headH * 0.7, { align: 'center' })
  })
  const gridY = headY + headH
  const rh = (h - (gridY - y)) / (big ? 6 : Math.max(rows.length, 5))
  doc.setDrawColor(...LINE)
  if (big) doc.line(x, gridY, x + w, gridY)
  rows.forEach((row, r) => {
    row.forEach((c, i) => {
      if (!c) return
      const cx = x + i * cw
      const cy = gridY + r * rh
      if (big) doc.rect(cx, cy, cw, rh)
      doc.setFont('helvetica', c.holiday ? 'bold' : 'normal')
      doc.setTextColor(...colorOf(c))
      if (big) {
        doc.setFontSize(16)
        doc.text(String(c.day), cx + 2, cy + 7)
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(6.5)
        doc.setTextColor(...MUTED)
        const extra = [c.pasaran, c.hijri ? `${c.hijri}H` : ''].filter(Boolean).join(' · ')
        if (extra) doc.text(extra, cx + cw - 2, cy + 5, { align: 'right' })
        if (c.holiday) {
          doc.setTextColor(...colorOf(c))
          doc.setFontSize(6)
          doc.text(doc.splitTextToSize(c.holiday, cw - 3).slice(0, 3), cx + 2, cy + 11)
        }
      } else {
        doc.setFontSize(Math.min(11, cw / 1.7))
        doc.text(String(c.day), cx + cw / 2, cy + rh * 0.68, { align: 'center' })
      }
    })
  })
}

export async function buildCalendarPdf(o: PdfOpts): Promise<Blob> {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ orientation: o.landscape ? 'landscape' : 'portrait', unit: 'mm', format: o.size })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const margin = o.size === 'a3' ? 14 : 10
  const hol = yearHolidays(o.year)
  const idx = o.lang === 'en' ? 1 : 0
  const legend = tr(
    'Merah: Minggu & libur nasional · Oranye: cuti bersama',
    'Red: Sundays & national holidays · Orange: joint leave',
  )
  const source = tr(
    `Libur menurut SKB 3 Menteri tahun ${o.year}; cek teks SKB resmi untuk perubahan.`,
    `Holidays per the ${o.year} joint ministerial decree; check the official text for changes.`,
  )

  if (o.scope === 'year') {
    const top = drawHeader(doc, o, W, margin, o.title || String(o.year), o.title ? String(o.year) : legend)
    const cols = o.landscape ? 4 : 3
    const mrows = 12 / cols
    // Reserve room at the bottom for the holiday list.
    const listH = H * 0.2
    const gridH = H - margin - top - listH
    const gap = 6
    const bw = (W - 2 * margin - gap * (cols - 1)) / cols
    const bh = (gridH - gap * (mrows - 1)) / mrows
    for (let m = 1; m <= 12; m++) {
      const col = (m - 1) % cols
      const row = Math.floor((m - 1) / cols)
      drawMonth(doc, o, monthCells(o.year, m, o.extras, hol), m, margin + col * (bw + gap), top + row * (bh + gap), bw, bh, false)
    }
    // Holiday list, in columns.
    const items = [...hol.entries()].sort(([a], [b]) => a.localeCompare(b))
    const ly = H - margin - listH + 4
    const lc = o.landscape ? 4 : 3
    const per = Math.ceil(items.length / lc)
    doc.setFontSize(o.size === 'a3' ? 9 : 7)
    const lh = (listH - 10) / Math.max(per, 1)
    items.forEach(([iso, h], i) => {
      const c = Math.floor(i / per)
      const r = i % per
      const [, mm, dd] = iso.split('-').map(Number)
      doc.setTextColor(...(h.cuti ? CUTI : RED))
      doc.text(`${dd} ${MONTHS[mm - 1][idx].slice(0, 3)}  ${h.name}`, margin + c * ((W - 2 * margin) / lc), ly + r * Math.min(lh, 5))
    })
    doc.setTextColor(...MUTED)
    doc.setFontSize(7)
    doc.text(`${legend}  ·  ${source}`, margin, H - margin / 2)
  } else {
    for (let m = 1; m <= 12; m++) {
      if (m > 1) doc.addPage()
      const top = drawHeader(doc, o, W, margin, o.title || String(o.year), o.title ? String(o.year) : legend)
      drawMonth(doc, o, monthCells(o.year, m, o.extras, hol), m, margin, top, W - 2 * margin, H - margin - top - 14, true)
      doc.setTextColor(...MUTED)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(7)
      doc.text(`${legend}  ·  ${source}`, margin, H - margin / 2)
    }
  }
  return doc.output('blob')
}

// Content calendar data: one synced record per planned post, plus exports.

import { tr } from '@/lib/i18n'

export type Status = 'idea' | 'production' | 'scheduled' | 'posted'
export const STATUSES: Status[] = ['idea', 'production', 'scheduled', 'posted']
export const statusName = (s: Status) =>
  ({ idea: tr('Ide', 'Idea'), production: tr('Produksi', 'In production'), scheduled: tr('Terjadwal', 'Scheduled'), posted: tr('Tayang', 'Posted') })[s]
export const STATUS_CLASS: Record<Status, string> = {
  idea: 'border-l-zinc-400',
  production: 'border-l-amber-500',
  scheduled: 'border-l-sky-500',
  posted: 'border-l-emerald-500',
}

export const PLATFORMS = ['Instagram', 'TikTok', 'YouTube', 'Facebook', 'X', 'LinkedIn', 'Threads', 'Blog'] as const

export interface Post {
  id: string
  /** YYYY-MM-DD */
  date: string
  time: string
  platform: string
  status: Status
  title: string
  caption: string
  hashtags: string
  updatedAt: number
}

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** 6 weeks of days starting on Monday, covering the month of `ref`. */
export function monthGrid(ref: Date) {
  const first = new Date(ref.getFullYear(), ref.getMonth(), 1)
  const start = new Date(first)
  start.setDate(1 - ((first.getDay() + 6) % 7))
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return d
  })
}

const sorted = (posts: Post[]) => [...posts].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))

export async function toExcel(posts: Post[]): Promise<Blob> {
  const { default: ExcelJS } = await import('exceljs')
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet(tr('Kalender konten', 'Content calendar'))
  ws.columns = [
    { header: tr('Tanggal', 'Date'), key: 'date', width: 12 },
    { header: tr('Jam', 'Time'), key: 'time', width: 8 },
    { header: 'Platform', key: 'platform', width: 12 },
    { header: 'Status', key: 'status', width: 12 },
    { header: tr('Judul', 'Title'), key: 'title', width: 30 },
    { header: 'Caption', key: 'caption', width: 60 },
    { header: 'Hashtag', key: 'hashtags', width: 30 },
  ]
  ws.getRow(1).font = { bold: true }
  for (const p of sorted(posts)) ws.addRow({ ...p, status: statusName(p.status) })
  ws.getColumn('caption').alignment = { wrapText: true, vertical: 'top' }
  return new Blob([await wb.xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}

export async function toPdf(posts: Post[], title: string): Promise<Blob> {
  const { jsPDF } = await import('jspdf')
  const { autoTable } = await import('jspdf-autotable')
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' })
  doc.setFontSize(14)
  doc.text(title, 36, 40)
  autoTable(doc, {
    startY: 56,
    head: [[tr('Tanggal', 'Date'), tr('Jam', 'Time'), 'Platform', 'Status', tr('Judul', 'Title'), 'Caption', 'Hashtag']],
    body: sorted(posts).map((p) => [p.date, p.time, p.platform, statusName(p.status), p.title, p.caption, p.hashtags]),
    styles: { fontSize: 8, cellPadding: 4, overflow: 'linebreak' },
    columnStyles: { 5: { cellWidth: 260 } },
    headStyles: { fillColor: [30, 30, 30] },
  })
  return doc.output('blob')
}

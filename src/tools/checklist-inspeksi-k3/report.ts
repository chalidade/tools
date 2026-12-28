import { tr } from '@/lib/i18n'
import { PACKAGED } from '@/lib/packaged'

export type Answer = 'ok' | 'no' | 'na' | ''

export interface Item {
  id: string
  text: string
  answer: Answer
  note: string
  /** JPEG data URL, already shrunk. */
  photo?: string
}

export interface Report {
  title: string
  place: string
  inspector: string
  date: string
  items: Item[]
  signature?: string
}

/** Shrinks a photo to ≤ 800 px JPEG for the report. */
export async function photoData(file: File): Promise<string> {
  const { decodeImage } = await import('@/lib/image')
  const img = await decodeImage(file)
  const s = Math.min(1, 800 / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * s)
  c.height = Math.round(img.height * s)
  c.getContext('2d')!.drawImage(img.source, 0, 0, c.width, c.height)
  img.close()
  return c.toDataURL('image/jpeg', 0.72)
}

/** The report as an A4 PDF, with photos and signature. */
export async function reportPdf(r: Report): Promise<Blob> {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
  const M = 14
  const W = 210 - M * 2
  let y = M
  const need = (h: number) => {
    if (y + h > 297 - M) {
      pdf.addPage()
      y = M
    }
  }
  pdf.setFont('helvetica', 'bold').setFontSize(15).text(r.title, M, y + 5)
  y += 10
  pdf.setFont('helvetica', 'normal').setFontSize(9)
  for (const l of [`${tr('Lokasi', 'Location')}: ${r.place || '-'}`, `${tr('Pemeriksa', 'Inspector')}: ${r.inspector || '-'}`, `${tr('Tanggal', 'Date')}: ${r.date}`]) {
    pdf.text(l, M, y + 3)
    y += 4.5
  }
  const ok = r.items.filter((i) => i.answer === 'ok').length
  const no = r.items.filter((i) => i.answer === 'no').length
  const na = r.items.filter((i) => i.answer === 'na').length
  pdf.text(`${tr('Hasil', 'Result')}: ${ok} ${tr('sesuai', 'OK')}, ${no} ${tr('temuan', 'findings')}, ${na} N/A`, M, y + 3)
  y += 8
  const label: Record<Answer, string> = { ok: tr('Sesuai', 'OK'), no: tr('Tidak sesuai', 'Finding'), na: 'N/A', '': '-' }
  r.items.forEach((it, i) => {
    const lines = pdf.splitTextToSize(`${i + 1}. ${it.text}`, W - 32) as string[]
    const noteLines = it.note ? (pdf.splitTextToSize(`${tr('Catatan', 'Note')}: ${it.note}`, W - 32) as string[]) : []
    const h = (lines.length + noteLines.length) * 4.2 + 3
    need(h)
    pdf.setDrawColor(220).line(M, y, M + W, y)
    pdf.setTextColor(0).setFontSize(9.5).text(lines, M, y + 4.5)
    pdf.setFont('helvetica', 'bold')
    if (it.answer === 'no') pdf.setTextColor(200, 0, 0)
    else if (it.answer === 'ok') pdf.setTextColor(0, 120, 40)
    pdf.text(label[it.answer], M + W, y + 4.5, { align: 'right' })
    pdf.setFont('helvetica', 'normal').setTextColor(90)
    if (noteLines.length) pdf.setFontSize(8.5).text(noteLines, M + 4, y + 4.5 + lines.length * 4.2)
    y += h
    if (it.photo) {
      const props = pdf.getImageProperties(it.photo)
      const pw = 70
      const ph = (props.height / props.width) * pw
      need(ph + 3)
      pdf.addImage(it.photo, 'JPEG', M + 4, y, pw, ph)
      y += ph + 3
    }
  })
  pdf.setTextColor(0)
  need(40)
  y += 8
  pdf.setFontSize(9).text(tr('Pemeriksa,', 'Inspector,'), M + W - 60, y)
  if (r.signature) pdf.addImage(r.signature, 'PNG', M + W - 60, y + 2, 50, 20)
  pdf.text(r.inspector || '(.....................)', M + W - 60, y + 28)
  if (!PACKAGED) pdf.setFontSize(7).setTextColor(150).text('lab.covatom.com', M, 297 - 8)
  return pdf.output('blob')
}

// Writes the minutes as PDF (pdf-lib) or Word (docx). Both are dynamic imports,
// loaded when a download button is pressed. Nothing leaves the device.

import { winAnsi, wrapLines } from '@/lib/bulk'
import type { Block } from './notulen'

export async function minutesPdf(bl: Block[]): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const W = 595.28
  const H = 841.89
  const M = 56
  const size = 10.5
  const lead = 15
  const ink = rgb(0.1, 0.1, 0.1)
  const line = rgb(0.75, 0.75, 0.75)
  let page = doc.addPage([W, H])
  let y = H - M
  const ensure = (need: number) => {
    if (y - need < M) {
      page = doc.addPage([W, H])
      y = H - M
    }
  }
  const wrap = (s: string, max: number, f = font, sz = size) => wrapLines(f, winAnsi(s), sz, max)
  const text = (s: string, x: number, f = font, sz = size) => page.drawText(winAnsi(s), { x, y, size: sz, font: f, color: ink })

  for (const b of bl) {
    if (b.t === 'title') {
      for (const l of wrap(b.text, W - 2 * M, bold, 17)) {
        ensure(24)
        text(l, M, bold, 17)
        y -= 24
      }
      page.drawLine({ start: { x: M, y: y + 12 }, end: { x: W - M, y: y + 12 }, thickness: 1, color: ink })
      y -= 6
    } else if (b.t === 'facts') {
      for (const [k, v] of b.rows) {
        const ls = wrap(v, W - 2 * M - 90)
        ensure(lead * ls.length)
        text(k, M, bold)
        for (const l of ls) {
          text(l, M + 90)
          y -= lead
        }
      }
      y -= 6
    } else if (b.t === 'h') {
      ensure(40)
      y -= 8
      text(b.text, M, bold, 12)
      y -= lead + 2
    } else if (b.t === 'p') {
      for (const para of b.text.split(/\r?\n/)) {
        const ls = para.trim() ? wrap(para, W - 2 * M) : ['']
        for (const l of ls) {
          ensure(lead)
          text(l, M)
          y -= lead
        }
      }
    } else if (b.t === 'list') {
      b.items.forEach((it, i) => {
        const ls = wrap(it, W - 2 * M - 22)
        ensure(lead * ls.length)
        text(b.numbered ? `${i + 1}.` : '-', M + 4)
        for (const l of ls) {
          text(l, M + 22)
          y -= lead
        }
      })
    } else {
      const inner = W - 2 * M
      const xs = b.widths.reduce<number[]>((a, w, i) => [...a, a[i] + w * inner], [M])
      const row = (cells: string[], f = font) => {
        const cols = cells.map((c, i) => wrap(c, b.widths[i] * inner - 8, f))
        const n = Math.max(...cols.map((c) => c.length))
        ensure(n * lead + 6)
        cols.forEach((ls, i) =>
          ls.forEach((l, k) => page.drawText(winAnsi(l), { x: xs[i] + 4, y: y - k * lead, size, font: f, color: ink })),
        )
        y -= n * lead + 2
        page.drawLine({ start: { x: M, y: y + 9 }, end: { x: W - M, y: y + 9 }, thickness: 0.5, color: line })
        y -= 4
      }
      row(b.head, bold)
      for (const r of b.rows) row(r)
    }
  }
  const bytes = await doc.save()
  return new Blob([bytes as BlobPart], { type: 'application/pdf' })
}

export async function minutesDocx(bl: Block[]): Promise<Blob> {
  const d = await import('docx')
  const kids: (InstanceType<typeof d.Paragraph> | InstanceType<typeof d.Table>)[] = []
  const none = { style: d.BorderStyle.NONE, size: 0, color: 'FFFFFF' }
  for (const b of bl) {
    if (b.t === 'title') kids.push(new d.Paragraph({ heading: d.HeadingLevel.TITLE, children: [new d.TextRun({ text: b.text, bold: true })] }))
    else if (b.t === 'facts')
      kids.push(
        new d.Table({
          width: { size: 100, type: d.WidthType.PERCENTAGE },
          borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none },
          rows: b.rows.map(
            ([k, v]) =>
              new d.TableRow({
                children: [
                  new d.TableCell({ width: { size: 22, type: d.WidthType.PERCENTAGE }, children: [new d.Paragraph({ children: [new d.TextRun({ text: k, bold: true })] })] }),
                  new d.TableCell({ width: { size: 78, type: d.WidthType.PERCENTAGE }, children: [new d.Paragraph(v)] }),
                ],
              }),
          ),
        }),
      )
    else if (b.t === 'h') kids.push(new d.Paragraph({ heading: d.HeadingLevel.HEADING_2, spacing: { before: 240 }, children: [new d.TextRun({ text: b.text, bold: true })] }))
    else if (b.t === 'p') for (const para of b.text.split(/\r?\n/)) kids.push(new d.Paragraph(para))
    else if (b.t === 'list') b.items.forEach((it, i) => kids.push(new d.Paragraph({ indent: { left: 360, hanging: 360 }, children: [new d.TextRun(`${b.numbered ? `${i + 1}.` : '•'}\t${it}`)] })))
    else
      kids.push(
        new d.Table({
          width: { size: 100, type: d.WidthType.PERCENTAGE },
          rows: [b.head, ...b.rows].map(
            (cells, ri) =>
              new d.TableRow({
                tableHeader: ri === 0,
                children: cells.map((c, i) => new d.TableCell({ width: { size: b.widths[i] * 100, type: d.WidthType.PERCENTAGE }, children: [new d.Paragraph({ children: [new d.TextRun({ text: c, bold: ri === 0 })] })] })),
              }),
          ),
        }),
      )
  }
  const doc = new d.Document({ sections: [{ children: kids }] })
  return d.Packer.toBlob(doc)
}

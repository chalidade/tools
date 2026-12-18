// PDF change report for bandingkan-dokumen: a summary, then the changed
// paragraphs with edits highlighted (long identical stretches are folded).
// pdf-lib is a dynamic import; its built-in font only covers Latin text, so
// other characters print as "?" (the on-screen view shows everything).

import { tr } from '@/lib/i18n'
import { winAnsi } from '@/lib/bulk'
import type { Piece } from '../text-diff/diff'
import type { Line } from '../text-diff/diff'
import type { Summary } from './compare'
import { layoutPieces, reportItems } from './layout'

export async function buildReport(lines: Line[], s: Summary, names: [string, string], words: boolean): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const W = 595.28
  const H = 841.89
  const M = 48
  const size = 9.5
  const lead = 14
  const maxW = W - 2 * M - 14
  let page = doc.addPage([W, H])
  let y = H - M
  const need = (h: number) => {
    if (y - h < M) {
      page = doc.addPage([W, H])
      y = H - M
    }
  }
  const text = (t: string, x: number, f = font, sz = size, color = rgb(0.1, 0.1, 0.1)) => page.drawText(winAnsi(t), { x, y, size: sz, font: f, color })

  text(tr('Laporan perbandingan dokumen', 'Document comparison report'), M, bold, 16)
  y -= 22
  text(`${tr('Asli', 'Original')}: ${names[0]}`.slice(0, 95), M, font, 9.5, rgb(0.35, 0.35, 0.35))
  y -= 13
  text(`${tr('Baru', 'Changed')}: ${names[1]}`.slice(0, 95), M, font, 9.5, rgb(0.35, 0.35, 0.35))
  y -= 20
  text(
    [tr(`${s.changed} paragraf diubah`, `${s.changed} paragraphs edited`), tr(`${s.added} ditambah`, `${s.added} added`), tr(`${s.removed} dihapus`, `${s.removed} removed`), tr(`${s.same} sama`, `${s.same} unchanged`)].join('  |  '),
    M,
    bold,
    10.5,
  )
  y -= 14
  text(tr(`Kata: +${s.wordsAdded} / -${s.wordsRemoved}`, `Words: +${s.wordsAdded} / -${s.wordsRemoved}`), M, font, 10)
  y -= 22

  const green = rgb(0.8, 0.94, 0.82)
  const red = rgb(0.98, 0.8, 0.8)
  for (const item of reportItems(lines)) {
    if (item.skipped !== undefined) {
      need(lead + 6)
      text(tr(`... ${item.skipped} paragraf sama ...`, `... ${item.skipped} identical paragraphs ...`), M + 14, font, 8.5, rgb(0.5, 0.5, 0.5))
      y -= lead + 4
      continue
    }
    const l = item.line!
    const pieces: Piece[] = words && l.parts ? l.parts : [{ op: l.op, text: l.text }]
    const rows = layoutPieces(font, pieces.map((p) => ({ ...p, text: winAnsi(p.text.replace(/\n/g, ' ')) })), size, maxW)
    const sign = l.op === 'add' ? '+' : l.op === 'del' ? '-' : ''
    for (const [ri, row] of rows.entries()) {
      need(lead)
      if (ri === 0 && sign) text(sign, M, bold, size, l.op === 'add' ? rgb(0.1, 0.5, 0.2) : rgb(0.75, 0.15, 0.15))
      for (const c of row) {
        const w = font.widthOfTextAtSize(c.text, size)
        const mark = c.op === 'add' ? green : c.op === 'del' ? red : null
        if (mark && /\S/.test(c.text)) page.drawRectangle({ x: M + 14 + c.x, y: y - 2.5, width: w, height: size + 3, color: mark })
        page.drawText(c.text, { x: M + 14 + c.x, y, size, font, color: c.op === 'eq' ? rgb(0.45, 0.45, 0.45) : rgb(0.08, 0.08, 0.08) })
        if (c.op === 'del' && /\S/.test(c.text)) page.drawLine({ start: { x: M + 14 + c.x, y: y + size * 0.3 }, end: { x: M + 14 + c.x + w, y: y + size * 0.3 }, thickness: 0.5, color: rgb(0.6, 0.1, 0.1) })
      }
      y -= lead
    }
    y -= 4
  }
  return doc.save()
}

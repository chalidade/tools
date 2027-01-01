import { cellDots } from './braille'

// Marian/standard-ish spacing: dots 2.5 mm apart, cells 6 mm apart, lines 10.5 mm apart.
const MM = 72 / 25.4
const DOT = 2.5 * MM
const CELL = 6.0 * MM
const LINE = 10.5 * MM
const MARGIN = 20 * MM

export async function brailleToPdf(braille: string): Promise<Blob> {
  const { PDFDocument, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const W = 595.28
  const H = 841.89
  const perLine = Math.floor((W - 2 * MARGIN) / CELL)
  const perPage = Math.floor((H - 2 * MARGIN) / LINE)
  // wrap by words so a word is not cut in the middle
  const lines: string[] = []
  for (const para of braille.split('\n')) {
    let cur = ''
    for (const word of para.split('\u2800')) {
      const w = Array.from(word)
      if (cur && Array.from(cur).length + 1 + w.length > perLine) { lines.push(cur); cur = '' }
      cur = cur ? cur + '\u2800' + word : word
      while (Array.from(cur).length > perLine) { const a = Array.from(cur); lines.push(a.slice(0, perLine).join('')); cur = a.slice(perLine).join('') }
    }
    lines.push(cur)
  }
  for (let p = 0; p < Math.max(1, Math.ceil(lines.length / perPage)); p++) {
    const page = doc.addPage([W, H])
    lines.slice(p * perPage, (p + 1) * perPage).forEach((ln, row) => {
      const top = H - MARGIN - row * LINE
      Array.from(ln).forEach((c, col) => {
        const x0 = MARGIN + col * CELL
        for (const d of cellDots(c)) {
          const cx = x0 + (d > 3 ? DOT : 0)
          const cy = top - ((d - 1) % 3) * DOT
          page.drawCircle({ x: cx, y: cy, size: 0.8 * MM, color: rgb(0, 0, 0) })
        }
      })
    })
  }
  const bytes = await doc.save()
  return new Blob([bytes as BlobPart], { type: 'application/pdf' })
}

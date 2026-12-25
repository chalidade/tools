// Letterhead to Word (docx header, repeats on every page) and to PDF
// (pdf-lib, A4, with an empty body ready to print on). The logo is a PNG
// data URL already scaled down in the browser.

export interface Kop {
  logo: string // PNG data URL or ''
  logoRight: string
  layout: 'kiri' | 'tengah'
  lines: { text: string; size: number; bold: boolean }[]
  rule: 'ganda' | 'tunggal' | 'tidak'
  color: string
}

const bytes = (dataUrl: string) => Uint8Array.from(atob(dataUrl.split(',')[1] ?? ''), (c) => c.charCodeAt(0))
const imgSize = (dataUrl: string) =>
  new Promise<{ w: number; h: number }>((resolve) => {
    const i = new Image()
    i.onload = () => resolve({ w: i.naturalWidth, h: i.naturalHeight })
    i.onerror = () => resolve({ w: 1, h: 1 })
    i.src = dataUrl
  })

export async function kopDocx(k: Kop): Promise<Blob> {
  const d = await import('docx')
  const { Document, Packer, Paragraph, TextRun, AlignmentType, Header, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle, VerticalAlign } = d
  const color = k.color.replace('#', '')
  const textParas = k.lines
    .filter((l) => l.text.trim())
    .map((l) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [new TextRun({ text: l.text, bold: l.bold, size: Math.round(l.size * 2), font: 'Times New Roman', color })] }))
  const logoRun = async (src: string) => {
    const s = await imgSize(src)
    const h = 80
    return new ImageRun({ type: 'png', data: bytes(src), transformation: { width: Math.round((s.w / s.h) * h), height: h } })
  }
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
  const noBorders = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none }
  let head: (InstanceType<typeof Paragraph> | InstanceType<typeof Table>)[]
  if (k.layout === 'kiri' && (k.logo || k.logoRight)) {
    const cell = (children: InstanceType<typeof Paragraph>[], pct: number) => new TableCell({ width: { size: pct, type: WidthType.PERCENTAGE }, verticalAlign: VerticalAlign.CENTER, borders: noBorders, children })
    head = [
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: noBorders,
        rows: [
          new TableRow({
            children: [
              cell([new Paragraph({ alignment: AlignmentType.CENTER, children: k.logo ? [await logoRun(k.logo)] : [] })], 16),
              cell(textParas, 68),
              cell([new Paragraph({ alignment: AlignmentType.CENTER, children: k.logoRight ? [await logoRun(k.logoRight)] : [] })], 16),
            ],
          }),
        ],
      }),
    ]
  } else head = [...(k.logo ? [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 }, children: [await logoRun(k.logo)] })] : []), ...textParas]
  const rule =
    k.rule === 'tidak'
      ? new Paragraph({ children: [] })
      : new Paragraph({ spacing: { before: 60 }, border: { bottom: { style: k.rule === 'ganda' ? BorderStyle.THICK_THIN_SMALL_GAP : BorderStyle.SINGLE, size: k.rule === 'ganda' ? 24 : 12, color, space: 1 } }, children: [] })
  const doc = new Document({
    sections: [
      {
        properties: { page: { margin: { top: 2600, bottom: 1134, left: 1418, right: 1134, header: 500 } } },
        headers: { default: new Header({ children: [...head, rule] }) },
        children: [new Paragraph({ children: [new TextRun({ text: '', font: 'Times New Roman', size: 24 })] })],
      },
    ],
  })
  return Packer.toBlob(doc)
}

export async function kopPdf(k: Kop): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const reg = await doc.embedFont(StandardFonts.TimesRoman)
  const bold = await doc.embedFont(StandardFonts.TimesRomanBold)
  const known = new Set(reg.getCharacterSet())
  const clean = (s: string) => [...s].map((c) => (known.has(c.codePointAt(0)!) ? c : '?')).join('')
  const n = parseInt(k.color.replace('#', ''), 16)
  const color = rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)
  const W = 595.28
  const H = 841.89
  const page = doc.addPage([W, H])
  const top = H - 36
  const logoH = 64
  const lines = k.lines.filter((l) => l.text.trim())
  const textH = lines.reduce((a, l) => a + l.size * 1.2, 0)
  let y = top
  const drawLogo = async (src: string, x: number, yTop: number) => {
    const img = await doc.embedPng(bytes(src))
    const w = (img.width / img.height) * logoH
    page.drawImage(img, { x: x - w / 2, y: yTop - logoH, width: w, height: logoH })
  }
  if (k.layout === 'tengah' && k.logo) {
    await drawLogo(k.logo, W / 2, y)
    y -= logoH + 6
  }
  const blockH = Math.max(textH, k.layout === 'kiri' && (k.logo || k.logoRight) ? logoH : 0)
  if (k.layout === 'kiri') {
    if (k.logo) await drawLogo(k.logo, 80, y - (blockH - logoH) / 2)
    if (k.logoRight) await drawLogo(k.logoRight, W - 80, y - (blockH - logoH) / 2)
  }
  let ty = y - (blockH - textH) / 2
  for (const l of lines) {
    const f = l.bold ? bold : reg
    const s = clean(l.text)
    const w = f.widthOfTextAtSize(s, l.size)
    ty -= l.size
    page.drawText(s, { x: W / 2 - w / 2, y: ty, size: l.size, font: f, color })
    ty -= l.size * 0.2
  }
  y -= blockH + 8
  if (k.rule !== 'tidak') {
    page.drawLine({ start: { x: 50, y }, end: { x: W - 50, y }, thickness: k.rule === 'ganda' ? 2.2 : 1, color })
    if (k.rule === 'ganda') page.drawLine({ start: { x: 50, y: y - 3.5 }, end: { x: W - 50, y: y - 3.5 }, thickness: 0.6, color })
  }
  return new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' })
}

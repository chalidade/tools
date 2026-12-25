// Draws certificates and letters from a template and one row of data.
// Text goes through pdf-lib's built-in fonts (embedded as standard fonts, WinAnsi),
// positions are percentages of the page so a design survives a paper change.

import type { PDFDocument, PDFFont, PDFImage, PDFPage } from 'pdf-lib'
import { fillTemplate, fitSize, hexRgb, qrPng, wrapLines, winAnsi } from '@/lib/bulk'

export type Row = Record<string, string>

export interface Box {
  id: number
  text: string
  /** Left edge, top edge and width, % of the page. */
  x: number
  y: number
  w: number
  size: number
  color: string
  bold: boolean
  align: 'left' | 'center' | 'right'
  family: 'sans' | 'serif' | 'mono'
  /** One line that shrinks to fit the width, instead of wrapping. */
  shrink: boolean
}

export interface QrSpec {
  on: boolean
  /** Text of the code; {{column}} is filled per row. */
  text: string
  /** Left edge, top edge (% of page) and side (% of page width). */
  x: number
  y: number
  size: number
}

export type Background = { kind: 'image' | 'pdf'; bytes: Uint8Array; mime: string } | null

export interface Design {
  landscape: boolean
  background: Background
  /** Draw a double frame (only when there is no background). */
  frame: boolean
  accent: string
  boxes: Box[]
  qr: QrSpec
}

export interface Letter {
  text: string
  background: Background
  size: number
  family: 'sans' | 'serif' | 'mono'
  /** Margins in mm. */
  margin: number
  /** Top margin in mm, to clear a letterhead. */
  top: number
}

export const A4 = { w: 595.28, h: 841.89 }
const MM = 72 / 25.4

export const box = (id: number, o: Partial<Box>): Box => ({
  id,
  text: '',
  x: 10,
  y: 40,
  w: 80,
  size: 18,
  color: '#1a1a1a',
  bold: false,
  align: 'center',
  family: 'serif',
  shrink: true,
  ...o,
})

export function defaultBoxes(): Box[] {
  return [
    box(1, { text: 'SERTIFIKAT', y: 16, size: 46, bold: true, color: '#7a5a12', family: 'serif' }),
    box(2, { text: 'Nomor: {{Nomor}}', y: 29, size: 12, color: '#555555', family: 'sans' }),
    box(3, { text: 'diberikan kepada', y: 38, size: 15, family: 'serif' }),
    box(4, { text: '{{Nama}}', y: 45, size: 38, bold: true, family: 'serif' }),
    box(5, { text: 'sebagai {{Peran}}', y: 59, size: 18, family: 'serif' }),
    box(6, { text: '{{Tanggal}}', y: 78, x: 10, w: 40, size: 13, align: 'left', family: 'sans' }),
  ]
}

export function defaultDesign(): Design {
  return {
    landscape: true,
    background: null,
    frame: true,
    accent: '#b8902a',
    boxes: defaultBoxes(),
    qr: { on: false, text: 'Sertifikat {{Nomor}} — {{Nama}}', x: 83, y: 72, size: 10 },
  }
}

const FONT_NAMES = {
  sans: ['Helvetica', 'HelveticaBold'],
  serif: ['TimesRoman', 'TimesRomanBold'],
  mono: ['Courier', 'CourierBold'],
} as const

interface Kit {
  doc: PDFDocument
  font: (family: Box['family'], bold: boolean) => PDFFont
  bg: { page?: Awaited<ReturnType<PDFDocument['embedPage']>>; img?: PDFImage; w: number; h: number } | null
}

async function makeKit(doc: PDFDocument, background: Background): Promise<Kit> {
  const { StandardFonts, PDFDocument: PD } = await import('pdf-lib')
  const fonts = new Map<string, PDFFont>()
  for (const f of ['sans', 'serif', 'mono'] as const) {
    for (const b of [0, 1]) fonts.set(`${f}${b}`, await doc.embedFont(StandardFonts[FONT_NAMES[f][b]]))
  }
  let bg: Kit['bg'] = null
  if (background?.kind === 'pdf') {
    const src = await PD.load(background.bytes)
    const first = src.getPage(0)
    const { width, height } = first.getSize()
    bg = { page: await doc.embedPage(first), w: width, h: height }
  } else if (background) {
    const img = background.mime === 'image/png' ? await doc.embedPng(background.bytes) : await doc.embedJpg(background.bytes)
    bg = { img, w: img.width, h: img.height }
  }
  return { doc, font: (f, b) => fonts.get(`${f}${b ? 1 : 0}`)!, bg }
}

function drawBackground(page: PDFPage, kit: Kit, W: number, H: number) {
  const bg = kit.bg
  if (!bg) return
  if (bg.page) {
    page.drawPage(bg.page, { x: 0, y: 0, width: W, height: H })
    return
  }
  // An image covers the page: scaled to fill, the overflow cropped by the page edge.
  const k = Math.max(W / bg.w, H / bg.h)
  const w = bg.w * k
  const h = bg.h * k
  page.drawImage(bg.img!, { x: (W - w) / 2, y: (H - h) / 2, width: w, height: h })
}

async function drawBox(page: PDFPage, kit: Kit, b: Box, row: Row, W: number, H: number) {
  const { rgb } = await import('pdf-lib')
  const text = winAnsi(fillTemplate(b.text, row)).trim()
  if (!text) return
  const font = kit.font(b.family, b.bold)
  const boxW = (b.w / 100) * W
  const left = (b.x / 100) * W
  const top = H - (b.y / 100) * H
  const color = rgb(...hexRgb(b.color))
  let size = b.size
  let lines: string[]
  if (b.shrink) {
    lines = [text.replace(/\n/g, ' ')]
    size = fitSize(font, lines[0], b.size, boxW, 8)
  } else lines = wrapLines(font, text, size, boxW)
  lines.forEach((line, i) => {
    const w = font.widthOfTextAtSize(line, size)
    const x = b.align === 'center' ? left + (boxW - w) / 2 : b.align === 'right' ? left + boxW - w : left
    page.drawText(line, { x, y: top - size * 0.85 - i * size * 1.3, size, font, color })
  })
}

/** One certificate page per row, all in one document. */
export async function buildCertificates(design: Design, rows: Row[]): Promise<Uint8Array> {
  const { PDFDocument, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const kit = await makeKit(doc, design.background)
  let W = design.landscape ? A4.h : A4.w
  let H = design.landscape ? A4.w : A4.h
  if (kit.bg?.page) {
    W = kit.bg.w
    H = kit.bg.h
  }
  const accent = rgb(...hexRgb(design.accent))
  for (const row of rows) {
    const page = doc.addPage([W, H])
    drawBackground(page, kit, W, H)
    if (!kit.bg && design.frame) {
      const m = Math.min(W, H) * 0.04
      page.drawRectangle({ x: m, y: m, width: W - 2 * m, height: H - 2 * m, borderColor: accent, borderWidth: 3 })
      page.drawRectangle({ x: m * 1.5, y: m * 1.5, width: W - 3 * m, height: H - 3 * m, borderColor: accent, borderWidth: 0.8 })
    }
    for (const b of design.boxes) await drawBox(page, kit, b, row, W, H)
    if (design.qr.on) {
      const text = fillTemplate(design.qr.text, row).trim()
      if (text) {
        const img = await doc.embedPng(await qrPng(text, 360))
        const side = (design.qr.size / 100) * W
        page.drawImage(img, { x: (design.qr.x / 100) * W, y: H - (design.qr.y / 100) * H - side, width: side, height: side })
      }
    }
  }
  return doc.save()
}

/** Text of a .docx as paragraphs, so a Word letter can become a {{column}} template. Formatting is dropped. */
export async function docxText(file: File): Promise<string> {
  const { default: JSZip } = await import('jszip')
  const zip = await JSZip.loadAsync(await file.arrayBuffer())
  const xml = await zip.file('word/document.xml')?.async('string')
  if (!xml) throw new Error('docx')
  const dom = new DOMParser().parseFromString(xml, 'application/xml')
  const out: string[] = []
  for (const p of Array.from(dom.getElementsByTagNameNS('*', 'p'))) {
    let s = ''
    for (const n of Array.from(p.getElementsByTagNameNS('*', '*'))) {
      if (n.localName === 't') s += n.textContent ?? ''
      else if (n.localName === 'tab') s += '    '
      else if (n.localName === 'br' || n.localName === 'cr') s += '\n'
    }
    out.push(s)
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

/** Paginates a filled letter on A4 with the given margins. One page set per row. */
export async function buildLetters(letter: Letter, rows: Row[]): Promise<Uint8Array> {
  const { PDFDocument, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const kit = await makeKit(doc, letter.background)
  const W = kit.bg?.page ? kit.bg.w : A4.w
  const H = kit.bg?.page ? kit.bg.h : A4.h
  const font = kit.font(letter.family, false)
  const side = letter.margin * MM
  const topM = Math.max(letter.top, letter.margin) * MM
  const bottomM = letter.margin * MM
  const lead = letter.size * 1.45
  const maxW = W - 2 * side
  for (const row of rows) {
    const text = winAnsi(fillTemplate(letter.text, row))
    let page: PDFPage | null = null
    let y = 0
    const fresh = () => {
      page = doc.addPage([W, H])
      drawBackground(page, kit, W, H)
      y = H - topM - letter.size
    }
    fresh()
    for (const para of text.split('\n')) {
      const lines = para.trim() === '' ? [''] : wrapLines(font, para, letter.size, maxW)
      for (const line of lines) {
        if (y < bottomM) fresh()
        if (line) page!.drawText(line, { x: side, y, size: letter.size, font, color: rgb(0.08, 0.08, 0.08) })
        y -= lead
      }
    }
  }
  return doc.save()
}

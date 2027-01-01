// ID card / business card drawing with pdf-lib: one card = front + back drawn
// at an offset on a page, so the same code serves one-card pages and A4 sheets.

import type { PDFDocument, PDFFont, PDFImage, PDFPage } from 'pdf-lib'
import { fitSize, hexRgb, imageBytes, qrPng, winAnsi, wrapLines } from '@/lib/bulk'
import { drawBarcode, encodeBarcode } from '@/tools/barcode/barcode'

export type Row = Record<string, string>

export const SIZES = {
  cr80: { w: 85.6, h: 53.98, id: 'CR80 (KTP/ATM) 85,6 × 54 mm', en: 'CR80 (ID/ATM) 85.6 × 54 mm' },
  biz: { w: 90, h: 55, id: 'Kartu nama 90 × 55 mm', en: 'Business card 90 × 55 mm' },
} as const
export type SizeKey = keyof typeof SIZES

export interface CardDesign {
  size: SizeKey
  portrait: boolean
  org: string
  tagline: string
  accent: string
  logo: { bytes: Uint8Array } | null
  /** Sheet column names ('' = none). */
  cName: string
  cLine2: string
  cLine3: string
  cPhoto: string
  cCode: string
  codeKind: 'qr' | 'barcode'
  backText: string
  sides: 'front' | 'both'
  layout: 'single' | 'sheet'
  /** Photo files by lowercase name without extension. */
}

const MM = 72 / 25.4
export const A4 = { w: 595.28, h: 841.89 }

export const cardSize = (d: CardDesign) => {
  const s = SIZES[d.size]
  return d.portrait ? { w: s.h * MM, h: s.w * MM } : { w: s.w * MM, h: s.h * MM }
}

export const photoKey = (name: string) => name.replace(/\.[^.]+$/, '').trim().toLowerCase()

interface Kit {
  r: PDFFont
  b: PDFFont
  logo: PDFImage | null
}

async function drawCode(doc: PDFDocument, page: PDFPage, d: CardDesign, value: string, x: number, y: number, w: number, h: number) {
  const { rgb } = await import('pdf-lib')
  if (!value) return
  if (d.codeKind === 'qr') {
    const side = Math.min(w, h)
    const img = await doc.embedPng(await qrPng(value, 300))
    page.drawImage(img, { x: x + (w - side) / 2, y: y + (h - side) / 2, width: side, height: side })
    return
  }
  const enc = encodeBarcode('code128', value)
  if (!enc.ok) return
  const dr = drawBarcode(enc.code, { module: 1, height: 40, showText: false, quiet: 0 })
  const k = w / dr.width
  const bh = Math.min(h, 40 * k * 1.2)
  for (const r of dr.rects) {
    page.drawRectangle({ x: x + r.x * k, y: y + (h - bh) / 2, width: r.w * k, height: bh, color: rgb(0, 0, 0) })
  }
}

interface Face {
  doc: PDFDocument
  page: PDFPage
  kit: Kit
  d: CardDesign
  row: Row
  photo: PDFImage | null
  ox: number
  oy: number
  w: number
  h: number
}

async function front(f: Face) {
  const { rgb } = await import('pdf-lib')
  const { page, kit, d, row, ox, oy, w, h } = f
  const accent = rgb(...hexRgb(d.accent))
  const ink = rgb(0.1, 0.1, 0.1)
  const get = (c: string) => winAnsi(c ? (row[c] ?? '') : '').replace(/\n/g, ' ').trim()
  page.drawRectangle({ x: ox, y: oy, width: w, height: h, color: rgb(1, 1, 1) })
  const strip = h * (d.portrait ? 0.16 : 0.26)
  page.drawRectangle({ x: ox, y: oy + h - strip, width: w, height: strip, color: accent })
  const pad = 4 * MM
  let tx = ox + pad
  if (kit.logo) {
    const lh = strip * 0.7
    const lw = (kit.logo.width / kit.logo.height) * lh
    page.drawImage(kit.logo, { x: tx, y: oy + h - strip + (strip - lh) / 2, width: lw, height: lh })
    tx += lw + 2 * MM
  }
  const org = winAnsi(d.org)
  const orgSize = fitSize(kit.b, org, 11, ox + w - pad - tx, 6)
  const dark = (hexRgb(d.accent).reduce((a, b) => a + b, 0) / 3) > 0.62
  page.drawText(org, { x: tx, y: oy + h - strip / 2 - orgSize * 0.35, size: orgSize, font: kit.b, color: dark ? ink : rgb(1, 1, 1) })

  const body = h - strip
  let textX = ox + pad
  let textW = w - 2 * pad
  if (f.photo) {
    const ph = d.portrait ? body * 0.42 : body - 2 * pad
    const pw = Math.min(ph * 0.75, w * 0.4)
    const phh = pw / 0.75
    const py = d.portrait ? oy + body - pad - phh : oy + pad + (body - 2 * pad - phh) / 2
    const px = d.portrait ? ox + (w - pw) / 2 : ox + pad
    page.drawImage(f.photo, { x: px, y: py, width: pw, height: phh })
    page.drawRectangle({ x: px, y: py, width: pw, height: phh, borderColor: accent, borderWidth: 1 })
    if (!d.portrait) {
      textX = px + pw + 3 * MM
      textW = ox + w - pad - textX
    }
  }
  let y = d.portrait && f.photo ? oy + body * 0.5 - 2 * MM : oy + body - pad - 12
  const lines: [string, PDFFont, number, number][] = [
    [get(d.cName), kit.b, 13, 0],
    [get(d.cLine2), kit.r, 9.5, 0.2],
    [get(d.cLine3), kit.r, 8.5, 0.4],
  ]
  for (const [text, font, size, grey] of lines) {
    if (!text) continue
    const s = fitSize(font, text, size, textW, 5)
    const ln = d.portrait ? [text] : wrapLines(font, text, s, textW).slice(0, 2)
    for (const l of ln) {
      const lw = font.widthOfTextAtSize(l, s)
      page.drawText(l, { x: d.portrait ? ox + (w - lw) / 2 : textX, y, size: s, font, color: rgb(0.1 + grey, 0.1 + grey, 0.1 + grey) })
      y -= s * 1.35
    }
    y -= 2
  }
  if (d.cCode && !f.photo && !d.portrait && d.sides === 'front') {
    const side = Math.min(body - 2 * pad, 20 * MM)
    await drawCode(f.doc, page, d, row[d.cCode] ?? '', ox + w - pad - side, oy + pad, side, side)
  }
}

async function back(f: Face) {
  const { rgb } = await import('pdf-lib')
  const { page, kit, d, row, ox, oy, w, h } = f
  const accent = rgb(...hexRgb(d.accent))
  const pad = 4 * MM
  page.drawRectangle({ x: ox, y: oy, width: w, height: h, color: rgb(1, 1, 1) })
  page.drawRectangle({ x: ox, y: oy, width: w, height: 3 * MM, color: accent })
  const codeBox = Math.min(h * 0.5, w * 0.45, 28 * MM)
  let y = oy + h - pad - 10
  const org = winAnsi(d.org)
  const os = fitSize(kit.b, org, 10, w - 2 * pad, 6)
  page.drawText(org, { x: ox + (w - kit.b.widthOfTextAtSize(org, os)) / 2, y, size: os, font: kit.b, color: rgb(0.1, 0.1, 0.1) })
  y -= os * 1.6
  const text = winAnsi(d.backText || d.tagline)
  if (text) {
    for (const l of wrapLines(kit.r, text, 7.5, w - 2 * pad).slice(0, 6)) {
      page.drawText(l, { x: ox + (w - kit.r.widthOfTextAtSize(l, 7.5)) / 2, y, size: 7.5, font: kit.r, color: rgb(0.35, 0.35, 0.35) })
      y -= 9.5
    }
  }
  if (d.cCode) {
    const bw = d.codeKind === 'qr' ? codeBox : Math.min(w - 2 * pad, 50 * MM)
    const bh = d.codeKind === 'qr' ? codeBox : 10 * MM
    await drawCode(f.doc, page, d, row[d.cCode] ?? '', ox + (w - bw) / 2, oy + 3 * MM + 2 * MM, bw, bh)
  }
}

function crop(page: PDFPage, ox: number, oy: number, w: number, h: number, rgbFn: typeof import('pdf-lib').rgb) {
  const c = rgbFn(0.4, 0.4, 0.4)
  const L = 4
  const g = 2
  for (const [x, y] of [[ox, oy], [ox + w, oy], [ox, oy + h], [ox + w, oy + h]] as const) {
    const sx = x === ox ? -1 : 1
    const sy = y === oy ? -1 : 1
    page.drawLine({ start: { x: x + sx * g, y }, end: { x: x + sx * (g + L), y }, thickness: 0.3, color: c })
    page.drawLine({ start: { x, y: y + sy * g }, end: { x, y: y + sy * (g + L) }, thickness: 0.3, color: c })
  }
}

export async function buildCards(d: CardDesign, rows: Row[], photos: Map<string, File>): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const kit: Kit = {
    r: await doc.embedFont(StandardFonts.Helvetica),
    b: await doc.embedFont(StandardFonts.HelveticaBold),
    logo: d.logo ? await doc.embedPng(d.logo.bytes) : null,
  }
  const { w, h } = cardSize(d)
  const photoCache = new Map<string, PDFImage | null>()
  const photoFor = async (row: Row) => {
    const key = photoKey(d.cPhoto ? (row[d.cPhoto] ?? '') : '')
    if (!key) return null
    if (!photoCache.has(key)) {
      const file = photos.get(key)
      let img: PDFImage | null = null
      if (file) {
        try {
          img = await doc.embedJpg((await imageBytes(file, { max: 480, jpeg: true, cover: 0.75 })).bytes)
        } catch {
          img = null
        }
      }
      photoCache.set(key, img)
    }
    return photoCache.get(key) ?? null
  }
  const face = async (page: PDFPage, row: Row, ox: number, oy: number, side: 'f' | 'b') => {
    const f: Face = { doc, page, kit, d, row, photo: await photoFor(row), ox, oy, w, h }
    await (side === 'f' ? front(f) : back(f))
  }
  const both = d.sides === 'both'
  if (d.layout === 'single') {
    for (const row of rows) {
      await face(doc.addPage([w, h]), row, 0, 0, 'f')
      if (both) await face(doc.addPage([w, h]), row, 0, 0, 'b')
    }
    return doc.save()
  }
  // A4 sheet: as many cards as fit with a 4 mm gap; backs are mirrored left-right so a long-edge duplex print lines up.
  const gap = 4 * MM
  const margin = 10 * MM
  const cols = Math.max(1, Math.floor((A4.w - 2 * margin + gap) / (w + gap)))
  const rws = Math.max(1, Math.floor((A4.h - 2 * margin + gap) / (h + gap)))
  const per = cols * rws
  const x0 = (A4.w - (cols * w + (cols - 1) * gap)) / 2
  const y0 = A4.h - (A4.h - (rws * h + (rws - 1) * gap)) / 2
  for (let s = 0; s < rows.length; s += per) {
    const chunk = rows.slice(s, s + per)
    const sides: ('f' | 'b')[] = both ? ['f', 'b'] : ['f']
    for (const side of sides) {
      const page = doc.addPage([A4.w, A4.h])
      for (const [i, row] of chunk.entries()) {
        const c = side === 'b' ? cols - 1 - (i % cols) : i % cols
        const r = Math.floor(i / cols)
        const ox = x0 + c * (w + gap)
        const oy = y0 - (r + 1) * h - r * gap
        await face(page, row, ox, oy, side)
        crop(page, ox, oy, w, h, rgb)
      }
    }
  }
  return doc.save()
}

// Draws stamps on PDF pages with pdf-lib, through the upright page space of
// src/lib/pdf-doc.ts so they land where the preview shows them.

import type { PDFFont } from 'pdf-lib'
import { openPdfDoc, pdfBlob, uprightPage } from '@/lib/pdf-doc'
import { formatNumber, fillStamp, layoutStamp, parseRange, placeBox, type Frame, type NumberMode, type Position, type TextLayout } from './stamp'

export type StampColor = 'red' | 'blue' | 'green' | 'black'
export const COLORS: Record<StampColor, [number, number, number]> = {
  red: [0.78, 0.1, 0.12],
  blue: [0.1, 0.25, 0.7],
  green: [0.08, 0.5, 0.25],
  black: [0.08, 0.08, 0.08],
}

export interface StampImage {
  png: Uint8Array
  url: string
  width: number
  height: number
}

export interface StampOptions {
  kind: 'text' | 'image'
  /** First line is the big one; the others are smaller. Placeholders allowed. */
  text: string
  image: StampImage | null
  /** Image width as a share of the page width. */
  imageWidth: number
  color: StampColor
  frame: Frame
  /** Font size of the first line in points. */
  size: number
  opacity: number
  /** Degrees, counter-clockwise. */
  angle: number
  position: Position
  pages: string
  prefix: string
  start: number
  digits: number
  numbering: NumberMode
}

let fontPromise: Promise<PDFFont> | null = null
/** Helvetica Bold metrics from a throwaway document; the PDF embeds its own copy. */
export function metricsFont() {
  fontPromise ??= import('pdf-lib').then(async ({ PDFDocument, StandardFonts }) => (await PDFDocument.create()).embedFont(StandardFonts.HelveticaBold))
  return fontPromise
}

/** The built-in font draws Latin text only; this keeps what it can. */
export function latin(s: string): string {
  return Array.from(s.normalize('NFC'))
    .map((ch) => {
      const c = ch.codePointAt(0)!
      return (c >= 0x20 && c <= 0x7e) || (c >= 0xa1 && c <= 0xff) || ch === '\n' || '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'.includes(ch) ? ch : c === 0xa0 ? ' ' : '?'
    })
    .join('')
}

export function todayText(lang: 'id' | 'en') {
  return new Date().toLocaleDateString(lang === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

export interface FileCtx {
  name: string
  /** 0-based index of the file in the batch. */
  index: number
  date: string
}

/** Box of the stamp on a page of `pw`×`ph` points, as `layoutStamp` + position — also used by the preview. */
export function stampGeometry(font: PDFFont, o: StampOptions, ctx: FileCtx, page: number, pages: number, pw: number, ph: number) {
  const no = formatNumber(o.prefix, o.start + (o.numbering === 'page' ? page - 1 : ctx.index), o.digits)
  const raw = fillStamp(o.text, { no, date: ctx.date, page, pages, file: ctx.name.replace(/\.pdf$/i, '') })
  const framed = o.frame !== 'none'
  const measure = (t: string, s: number) => {
    try {
      return font.widthOfTextAtSize(latin(t), s)
    } catch {
      return t.length * s * 0.6
    }
  }
  const layout: TextLayout = layoutStamp(raw.split('\n').map(latin), o.size, measure, pw * 0.9, framed)
  let w = layout.width
  let h = layout.height
  if (o.kind === 'image' && o.image) {
    w = pw * o.imageWidth
    h = (w * o.image.height) / o.image.width
    if (h > ph * 0.8) {
      w *= (ph * 0.8) / h
      h = ph * 0.8
    }
  }
  const { cx, cy } = placeBox(pw, ph, w, h, o.position, Math.min(pw, ph) * 0.04)
  return { layout, w, h, cx, cy }
}

export async function stampPdf(file: File, o: StampOptions, ctx: FileCtx, onProgress?: (done: number, total: number) => void): Promise<Blob> {
  const { StandardFonts, rgb, pushGraphicsState, popGraphicsState, concatTransformationMatrix } = await import('pdf-lib')
  const doc = await openPdfDoc(new Uint8Array(await file.arrayBuffer()))
  const font = await doc.embedFont(StandardFonts.HelveticaBold)
  const image = o.kind === 'image' && o.image ? await doc.embedPng(o.image.png) : null
  const all = doc.getPages()
  const wanted = parseRange(o.pages, all.length) ?? []
  const color = rgb(...COLORS[o.color])
  const rad = (o.angle * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)

  for (const [k, i] of wanted.entries()) {
    const page = all[i]
    const view = await uprightPage(page)
    const g = stampGeometry(font, o, ctx, i + 1, all.length, view.width, view.height)
    view.upright(() => {
      // Draw around (0, 0) in a rotated, translated frame so the whole stamp turns about its centre.
      page.pushOperators(pushGraphicsState(), concatTransformationMatrix(cos, sin, -sin, cos, g.cx, g.cy))
      if (image) {
        page.drawImage(image, { x: -g.w / 2, y: -g.h / 2, width: g.w, height: g.h, opacity: o.opacity })
      } else {
        if (o.frame !== 'none') {
          const t = Math.max(1.2, o.size * 0.07)
          page.drawRectangle({ x: -g.w / 2, y: -g.h / 2, width: g.w, height: g.h, borderColor: color, borderWidth: t, borderOpacity: o.opacity, opacity: 0 })
          if (o.frame === 'double') {
            const d = t * 2.6
            page.drawRectangle({ x: -g.w / 2 + d, y: -g.h / 2 + d, width: g.w - 2 * d, height: g.h - 2 * d, borderColor: color, borderWidth: t * 0.5, borderOpacity: o.opacity, opacity: 0 })
          }
        }
        const pad = o.frame === 'none' ? 0 : o.size * 0.45
        let y = g.h / 2 - pad
        for (const line of g.layout.lines) {
          y -= line.size
          const w = font.widthOfTextAtSize(line.text, line.size)
          page.drawText(line.text, { x: -w / 2, y: y + line.size * 0.2, size: line.size, font, color, opacity: o.opacity })
          y -= g.layout.lines[0].size * 0.18
        }
      }
      page.pushOperators(popGraphicsState())
    })
    onProgress?.(k + 1, wanted.length)
  }
  return pdfBlob(doc)
}

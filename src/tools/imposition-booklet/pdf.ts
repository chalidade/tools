// Draws the imposed sheets with pdf-lib: every sheet side is a landscape page
// holding two source pages side by side, scaled to fit, rotation respected.

import { newPdfDoc, openPdfDoc, pdfBlob } from '@/lib/pdf-doc'
import type { Plan } from './impose'

export type Paper = 'a4' | 'a3' | 'f4'
/** Portrait sizes in points. */
const PAPER: Record<Paper, [number, number]> = { a4: [595.28, 841.89], a3: [841.89, 1190.55], f4: [609.45, 935.43] }

export interface Output {
  /** both = one file, front/back alternating (duplex, flip on short edge). */
  mode: 'duplex' | 'split'
  paper: Paper
  /** Space between the two pages at the fold, pt. */
  gutter: number
  /** Split mode: backs in reverse order. */
  reverseBacks: boolean
  marks: boolean
}

export async function imposePdf(file: File, plan: Plan, o: Output): Promise<{ name: string; blob: Blob }[]> {
  const src = await openPdfDoc(new Uint8Array(await file.arrayBuffer()))
  const { degrees, rgb } = await import('pdf-lib')
  const pages = src.getPages()
  // The sheet is the paper turned landscape: H across, W tall.
  const [W, H] = PAPER[o.paper]
  const cache = new Map<number, Awaited<ReturnType<typeof make>>>()
  const docs = o.mode === 'duplex' ? [await newPdfDoc()] : [await newPdfDoc(), await newPdfDoc()]
  async function make(doc: Awaited<ReturnType<typeof newPdfDoc>>, idx: number) {
    const page = pages[idx]
    const box = page.getCropBox()
    return { page, box, form: await doc.embedPage(page, { left: box.x, bottom: box.y, right: box.x + box.width, top: box.y + box.height }) }
  }
  async function side(doc: Awaited<ReturnType<typeof newPdfDoc>>, pair: [number | null, number | null], cacheKey: number) {
    const sheet = doc.addPage([H, W])
    const half = (H - o.gutter) / 2
    for (const [k, n] of pair.entries()) {
      if (n === null || !pages[n - 1]) continue
      const key = cacheKey * 100000 + n
      let e = cache.get(key)
      if (!e) cache.set(key, (e = await make(doc, n - 1)))
      const angle = (((e.page.getRotation().angle % 360) + 360) % 360) as 0 | 90 | 180 | 270
      const sideways = angle === 90 || angle === 270
      const uw = sideways ? e.box.height : e.box.width
      const uh = sideways ? e.box.width : e.box.height
      const scale = Math.min(half / uw, W / uh)
      const w = uw * scale
      const h = uh * scale
      // left page hugs the fold from the left, right page from the right
      const x = k === 0 ? half - w : half + o.gutter
      const y = (W - h) / 2
      const sw = e.box.width * scale
      const sh = e.box.height * scale
      const origin = { 0: { x, y }, 90: { x, y: y + sw }, 180: { x: x + sw, y: y + sh }, 270: { x: x + sh, y } }[angle]
      sheet.drawPage(e.form, { x: origin.x, y: origin.y, width: sw, height: sh, rotate: degrees(-angle) })
    }
    if (o.marks) {
      const c = rgb(0.6, 0.6, 0.6)
      sheet.drawLine({ start: { x: H / 2, y: 0 }, end: { x: H / 2, y: 10 }, thickness: 0.5, color: c })
      sheet.drawLine({ start: { x: H / 2, y: W - 10 }, end: { x: H / 2, y: W }, thickness: 0.5, color: c })
    }
  }
  if (o.mode === 'duplex') {
    for (const s of plan.sheets) {
      await side(docs[0], s.front, 0)
      await side(docs[0], s.back, 0)
    }
    return [{ name: 'booklet.pdf', blob: await pdfBlob(docs[0]) }]
  }
  for (const s of plan.sheets) await side(docs[0], s.front, 0)
  const backs = o.reverseBacks ? [...plan.sheets].reverse() : plan.sheets
  for (const s of backs) await side(docs[1], s.back, 1)
  return [
    { name: 'booklet-1-depan.pdf', blob: await pdfBlob(docs[0]) },
    { name: 'booklet-2-belakang.pdf', blob: await pdfBlob(docs[1]) },
  ]
}

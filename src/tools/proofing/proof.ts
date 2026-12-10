// Client proofing: every photo made small and watermarked, then laid out as
// a numbered contact sheet (PDF) or packed as a ZIP with a pick list.

import { tr } from '@/lib/i18n'
import { renderMarked, type MarkOpts } from '../watermark-foto/render'
import { fitSize } from '../watermark-foto/layout'

export const PAPERS = {
  a4: [595.28, 841.89],
  f4: [609.45, 935.43],
  letter: [612, 792],
} as const
export type Paper = keyof typeof PAPERS

export interface ProofOpts {
  studio: string
  subtitle: string
  mark: string
  opacity: number
  maxSide: number
  cols: number
  paper: Paper
  label: 'number' | 'name' | 'both'
}

export const proofMark = (text: string, opacity: number): MarkOpts => ({
  kind: 'text',
  text,
  color: 'white',
  size: 34,
  opacity,
  position: 'tile',
  margin: 4,
  spacing: 70,
  angle: -30,
})

export const pad = (n: number, total: number) => String(n).padStart(String(total).length < 3 ? 3 : String(total).length, '0')

export function caption(i: number, total: number, name: string, how: ProofOpts['label']) {
  const no = `#${pad(i + 1, total)}`
  return how === 'number' ? no : how === 'name' ? name : `${no} · ${name}`
}

/** One proof: shrunk to maxSide and watermarked, as JPEG. */
export async function makeProof(file: File, o: ProofOpts): Promise<{ blob: Blob; w: number; h: number }> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  try {
    const { w, h } = fitSize(bmp.width, bmp.height, o.maxSide)
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, w, h)
    if (o.mark.trim()) renderMarked(ctx, bmp, w, h, proofMark(o.mark, o.opacity), null)
    else ctx.drawImage(bmp, 0, 0, w, h)
    const blob = await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), 'image/jpeg', 0.72))
    return { blob, w, h }
  } finally {
    bmp.close()
  }
}

/** Helvetica in pdf-lib only has WinAnsi glyphs: anything else becomes "?". */
const ansi = (s: string) => s.replace(/[^\x20-\x7e -ÿ]/g, '?')

export async function contactSheet(
  files: File[],
  o: ProofOpts,
  logo: Blob | null,
  onProgress: (p: number) => void,
): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  let logoImg = null
  if (logo) {
    const bytes = new Uint8Array(await logo.arrayBuffer())
    try {
      logoImg = logo.type === 'image/png' ? await doc.embedPng(bytes) : await doc.embedJpg(bytes)
    } catch {
      logoImg = null
    }
  }
  const [PW, PH] = PAPERS[o.paper]
  const m = 36
  const gap = 12
  const headH = 54
  const labelH = 14
  const cw = (PW - 2 * m - (o.cols - 1) * gap) / o.cols
  const boxH = cw * 0.75
  const cellH = boxH + labelH + gap
  const rows = Math.max(1, Math.floor((PH - 2 * m - headH - 20) / cellH))
  const perPage = rows * o.cols
  const pages = Math.ceil(files.length / perPage)
  const date = new Date().toISOString().slice(0, 10)

  let page = null as ReturnType<typeof doc.addPage> | null
  for (let i = 0; i < files.length; i++) {
    const slot = i % perPage
    if (slot === 0) {
      page = doc.addPage([PW, PH])
      let x = m
      if (logoImg) {
        const s = 36 / logoImg.height
        page.drawImage(logoImg, { x, y: PH - m - 36, width: logoImg.width * s, height: 36 })
        x += logoImg.width * s + 12
      }
      page.drawText(ansi(o.studio || 'Proof'), { x, y: PH - m - 16, size: 16, font: bold })
      page.drawText(ansi([o.subtitle, tr(`${files.length} foto`, `${files.length} photos`), date].filter(Boolean).join('  ·  ')), { x, y: PH - m - 32, size: 9, font, color: rgb(0.35, 0.35, 0.35) })
      page.drawText(`${Math.floor(i / perPage) + 1} / ${pages}`, { x: PW - m - 30, y: m / 2, size: 8, font, color: rgb(0.5, 0.5, 0.5) })
    }
    const col = slot % o.cols
    const row = Math.floor(slot / o.cols)
    const x0 = m + col * (cw + gap)
    const yTop = PH - m - headH - row * cellH
    const { blob, w, h } = await makeProof(files[i], o)
    const img = await doc.embedJpg(new Uint8Array(await blob.arrayBuffer()))
    const s = Math.min(cw / w, boxH / h)
    const iw = w * s
    const ih = h * s
    page!.drawRectangle({ x: x0, y: yTop - boxH, width: cw, height: boxH, color: rgb(0.95, 0.95, 0.95) })
    page!.drawImage(img, { x: x0 + (cw - iw) / 2, y: yTop - boxH + (boxH - ih) / 2, width: iw, height: ih })
    const full = ansi(caption(i, files.length, files[i].name, o.label))
    let text = full
    for (let n = full.length; n > 4 && font.widthOfTextAtSize(text, 8) > cw; n--) text = full.slice(0, n) + '...'
    page!.drawText(text, { x: x0, y: yTop - boxH - 10, size: 8, font })
    onProgress((i + 1) / files.length)
  }
  return new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' })
}

/** Small watermarked JPEGs plus a numbered list the client can tick and send back. */
export async function proofZip(files: File[], o: ProofOpts, onProgress: (p: number) => void): Promise<Blob> {
  const { default: JSZip } = await import('jszip')
  const zip = new JSZip()
  const lines: string[] = []
  const csv: string[] = ['no,file,pilih']
  for (let i = 0; i < files.length; i++) {
    const no = pad(i + 1, files.length)
    const { blob } = await makeProof(files[i], o)
    zip.file(`${no}-${files[i].name.replace(/\.[^.]+$/, '')}.jpg`, blob, { binary: true })
    lines.push(`[ ] #${no}  ${files[i].name}`)
    csv.push(`${no},"${files[i].name.replace(/"/g, '""')}",`)
    onProgress((i + 1) / files.length)
  }
  const head = [o.studio, o.subtitle].filter(Boolean).join(' — ')
  zip.file('daftar-pilihan.txt', `${head}\n\nCentang [x] foto yang dipilih, lalu kirim balik file ini.\nTick [x] the photos you pick, then send this file back.\n\n${lines.join('\n')}\n`)
  zip.file('daftar-pilihan.csv', csv.join('\n') + '\n')
  return zip.generateAsync({ type: 'blob', compression: 'STORE' })
}

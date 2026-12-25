// A drawing sheet (ISO A-sizes, landscape) with its frame and a title block
// in the bottom-right corner, as a list of primitives in millimetres. The
// same list draws the SVG preview and the vector PDF (jsPDF), so they match.

export const PAPERS = { A4: [297, 210], A3: [420, 297], A2: [594, 420], A1: [841, 594], A0: [1189, 841] } as const
export type Paper = keyof typeof PAPERS

export interface Block {
  firm: string
  firmLine: string
  project: string
  owner: string
  place: string
  title: string
  scale: string
  sheet: string
  sheets: string
  code: string
  drawn: string
  checked: string
  approved: string
  date: string
  rev: string
  notes: string
}

export type Prim =
  | { k: 'rect'; x: number; y: number; w: number; h: number; lw: number; fill?: boolean }
  | { k: 'line'; x1: number; y1: number; x2: number; y2: number; lw: number }
  | { k: 'text'; x: number; y: number; s: string; size: number; bold?: boolean; align?: 'left' | 'center' }

/** Text size in mm from points. */
const pt = (p: number) => (p * 25.4) / 72

export function sheet(paper: Paper, b: Block, binding: boolean) {
  const [W, H] = PAPERS[paper]
  const m = paper === 'A4' || paper === 'A3' ? 10 : 15
  const left = binding ? 25 : m
  const out: Prim[] = [{ k: 'rect', x: left, y: m, w: W - left - m, h: H - 2 * m, lw: 0.7 }]
  // Title block 180 × 62 mm (A4: 150 wide), bottom-right inside the frame.
  const bw = paper === 'A4' ? 150 : 180
  const bh = 62
  const x0 = W - m - bw
  const y0 = H - m - bh
  out.push({ k: 'rect', x: x0, y: y0, w: bw, h: bh, lw: 0.5 })
  const row = (y: number) => out.push({ k: 'line', x1: x0, y1: y, x2: x0 + bw, y2: y, lw: 0.25 })
  const col = (x: number, ya: number, yb: number) => out.push({ k: 'line', x1: x, y1: ya, x2: x, y2: yb, lw: 0.25 })
  const label = (x: number, y: number, s: string) => out.push({ k: 'text', x: x + 1.5, y: y + 3, s, size: pt(5.5) })
  const val = (x: number, y: number, s: string, size = 8, bold = false) => out.push({ k: 'text', x: x + 1.5, y, s, size: pt(size), bold })
  const half = bw / 2
  // Row 1: firm (12 mm)
  out.push({ k: 'text', x: x0 + bw / 2, y: y0 + 6, s: b.firm.toUpperCase(), size: pt(10), bold: true, align: 'center' })
  out.push({ k: 'text', x: x0 + bw / 2, y: y0 + 10, s: b.firmLine, size: pt(6), align: 'center' })
  row(y0 + 12)
  // Row 2: project / owner (10 mm)
  col(x0 + half, y0 + 12, y0 + 22)
  label(x0, y0 + 12, 'PROYEK / PROJECT'); val(x0, y0 + 20, b.project, 7.5, true)
  label(x0 + half, y0 + 12, 'PEMILIK / OWNER'); val(x0 + half, y0 + 20, b.owner, 7.5)
  row(y0 + 22)
  // Row 3: location (8 mm)
  label(x0, y0 + 22, 'LOKASI / LOCATION'); val(x0, y0 + 28.5, b.place, 7)
  row(y0 + 30)
  // Row 4: drawing title (12 mm)
  label(x0, y0 + 30, 'JUDUL GAMBAR / DRAWING TITLE'); val(x0, y0 + 39.5, b.title.toUpperCase(), 10, true)
  row(y0 + 42)
  // Row 5: drawn / checked / approved / date (10 mm)
  const q = bw / 4
  ;[['DIGAMBAR / DRAWN', b.drawn], ['DIPERIKSA / CHECKED', b.checked], ['DISETUJUI / APPROVED', b.approved], ['TANGGAL / DATE', b.date]].forEach(([l, v], i) => {
    if (i) col(x0 + q * i, y0 + 42, y0 + 52)
    label(x0 + q * i, y0 + 42, l)
    val(x0 + q * i, y0 + 50, v, 7)
  })
  row(y0 + 52)
  // Row 6: scale / code / sheet / rev (10 mm)
  ;[['SKALA / SCALE', b.scale], ['KODE / CODE', b.code], ['LEMBAR / SHEET', b.sheets ? `${b.sheet} / ${b.sheets}` : b.sheet], ['REV', b.rev]].forEach(([l, v], i) => {
    if (i) col(x0 + q * i, y0 + 52, y0 + 62)
    label(x0 + q * i, y0 + 52, l)
    val(x0 + q * i, y0 + 60, v, i === 2 ? 9 : 8, i === 2)
  })
  // Notes box above the title block.
  if (b.notes.trim()) {
    const lines = b.notes.split('\n').slice(0, 8)
    const nh = 6 + lines.length * 3.6
    out.push({ k: 'rect', x: x0, y: y0 - nh, w: bw, h: nh, lw: 0.25 })
    label(x0, y0 - nh, 'CATATAN / NOTES')
    lines.forEach((l, i) => val(x0, y0 - nh + 7.5 + i * 3.6, l, 6.5))
  }
  return { W, H, prims: out }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function toSvg(W: number, H: number, prims: Prim[]) {
  const body = prims
    .map((p) =>
      p.k === 'rect'
        ? `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="none" stroke="#000" stroke-width="${p.lw}"/>`
        : p.k === 'line'
          ? `<line x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" stroke="#000" stroke-width="${p.lw}"/>`
          : `<text x="${p.x}" y="${p.y}" font-size="${p.size.toFixed(2)}" font-family="Helvetica, Arial, sans-serif"${p.bold ? ' font-weight="700"' : ''}${p.align === 'center' ? ' text-anchor="middle"' : ''}>${esc(p.s)}</text>`,
    )
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/>${body}</svg>`
}

export async function toPdf(W: number, H: number, prims: Prim[]) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ unit: 'mm', format: [W, H], orientation: 'landscape' })
  for (const p of prims) {
    if (p.k === 'rect') {
      pdf.setLineWidth(p.lw)
      pdf.rect(p.x, p.y, p.w, p.h)
    } else if (p.k === 'line') {
      pdf.setLineWidth(p.lw)
      pdf.line(p.x1, p.y1, p.x2, p.y2)
    } else {
      pdf.setFont('helvetica', p.bold ? 'bold' : 'normal')
      pdf.setFontSize((p.size * 72) / 25.4)
      pdf.text(p.s, p.x, p.y, { align: p.align === 'center' ? 'center' : 'left' })
    }
  }
  return pdf.output('blob')
}

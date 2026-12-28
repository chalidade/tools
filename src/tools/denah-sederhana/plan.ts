// A floor plan as rectangles in metres, drawn to SVG; the same SVG is the
// on-screen editor (with handles) and, without them, the PNG/PDF export.

import { locale } from '@/lib/i18n'
import { canvasBlob } from '@/lib/image'

export interface Room {
  id: string
  name: string
  x: number
  y: number
  w: number
  h: number
}

export interface Plan {
  title: string
  /** Plot (or drawing area) size in metres. */
  width: number
  height: number
  grid: number
  wall: number
  rooms: Room[]
}

export const snap = (v: number, g: number) => +(Math.round(v / g) * g).toFixed(3)
export const area = (r: Room) => r.w * r.h

const fmt = (n: number) => (Math.round(n * 100) / 100).toLocaleString(locale())
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

/** Pixels per metre for an export: `want`, less for a plot so large the canvas would not fit in memory. */
export const exportPx = (p: Plan, want: number) => Math.min(want, Math.sqrt(16e6 / ((p.width + 2.4) * (p.height + 3.3))))

/** Plain SVG (no handles) at `px` pixels per metre, black on white, with dimensions and a title block. */
export function planSvg(p: Plan, px = 60, labels: { area: string; scaleNote: string }) {
  const pad = 1.2
  const W = (p.width + pad * 2) * px
  const H = (p.height + pad * 2 + 0.9) * px
  const X = (m: number) => (m + pad) * px
  const Y = (m: number) => (m + pad) * px
  const wallPx = Math.max(1.5, p.wall * px * 0.5)
  const parts: string[] = []
  // light grid
  for (let x = 0; x <= p.width + 1e-9; x += 1) parts.push(`<line x1="${X(x)}" y1="${Y(0)}" x2="${X(x)}" y2="${Y(p.height)}" stroke="#eee" stroke-width="1"/>`)
  for (let y = 0; y <= p.height + 1e-9; y += 1) parts.push(`<line x1="${X(0)}" y1="${Y(y)}" x2="${X(p.width)}" y2="${Y(y)}" stroke="#eee" stroke-width="1"/>`)
  parts.push(`<rect x="${X(0)}" y="${Y(0)}" width="${p.width * px}" height="${p.height * px}" fill="none" stroke="#999" stroke-dasharray="6 4"/>`)
  for (const r of p.rooms) {
    parts.push(`<rect x="${X(r.x)}" y="${Y(r.y)}" width="${r.w * px}" height="${r.h * px}" fill="#fff" stroke="#111" stroke-width="${wallPx}"/>`)
    const cx = X(r.x + r.w / 2)
    const cy = Y(r.y + r.h / 2)
    const fs = Math.max(10, Math.min(px * 0.32, (r.w * px) / Math.max(4, r.name.length * 0.6)))
    parts.push(`<text x="${cx}" y="${cy - fs * 0.15}" font-size="${fs}" font-weight="600" text-anchor="middle" fill="#111">${esc(r.name)}</text>`)
    const size = `${fmt(r.w)} × ${fmt(r.h)} m · ${fmt(area(r))} m²`
    // kept inside the walls of a narrow room
    const fs2 = Math.min(fs * 0.75, (r.w * px * 0.9) / (size.length * 0.5))
    parts.push(`<text x="${cx}" y="${cy + fs * 1.05}" font-size="${fs2}" text-anchor="middle" fill="#555">${size}</text>`)
  }
  // overall dimensions
  const dim = (x1: number, y1: number, x2: number, y2: number, text: string, vertical = false) => {
    parts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#333" stroke-width="1"/>`)
    const t = 4
    if (vertical) parts.push(`<line x1="${x1 - t}" y1="${y1}" x2="${x1 + t}" y2="${y1}" stroke="#333"/><line x1="${x2 - t}" y1="${y2}" x2="${x2 + t}" y2="${y2}" stroke="#333"/>`)
    else parts.push(`<line x1="${x1}" y1="${y1 - t}" x2="${x1}" y2="${y1 + t}" stroke="#333"/><line x1="${x2}" y1="${y2 - t}" x2="${x2}" y2="${y2 + t}" stroke="#333"/>`)
    const mx = (x1 + x2) / 2
    const my = (y1 + y2) / 2
    parts.push(vertical ? `<text x="${mx - 8}" y="${my}" font-size="${px * 0.22}" text-anchor="middle" transform="rotate(-90 ${mx - 8} ${my})" fill="#333">${text}</text>` : `<text x="${mx}" y="${my - 6}" font-size="${px * 0.22}" text-anchor="middle" fill="#333">${text}</text>`)
  }
  dim(X(0), Y(0) - px * 0.5, X(p.width), Y(0) - px * 0.5, `${fmt(p.width)} m`)
  dim(X(0) - px * 0.5, Y(0), X(0) - px * 0.5, Y(p.height), `${fmt(p.height)} m`, true)
  const total = p.rooms.reduce((a, r) => a + area(r), 0)
  parts.push(`<text x="${X(0)}" y="${Y(p.height) + px * 0.75}" font-size="${px * 0.28}" font-weight="600" fill="#111">${esc(p.title)}</text>`)
  parts.push(`<text x="${X(p.width)}" y="${Y(p.height) + px * 0.75}" font-size="${px * 0.22}" text-anchor="end" fill="#555">${esc(labels.area)} ${fmt(total)} m² · ${esc(labels.scaleNote)}</text>`)
  // 1 m scale bar
  parts.push(`<rect x="${X(0)}" y="${Y(p.height) + px * 1.05}" width="${px}" height="4" fill="#111"/><text x="${X(0) + px + 6}" y="${Y(p.height) + px * 1.05 + 5}" font-size="${px * 0.18}" fill="#555">1 m</text>`)
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Helvetica, Arial, sans-serif"><rect width="100%" height="100%" fill="#fff"/>${parts.join('')}</svg>`, W, H }
}

export async function svgToPng(svg: string, W: number, H: number) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const c = document.createElement('canvas')
    c.width = Math.round(W)
    c.height = Math.round(H)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
    return canvasBlob(c, 'image/png')
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** A4 landscape PDF with the plan drawn at a true standard scale (1:50, 1:100 …) when one fits. */
export async function planPdf(p: Plan, labels: { area: string }) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const avail = { w: 297 - 20, h: 210 - 20 }
  const scales = [20, 25, 50, 75, 100, 125, 150, 200, 250, 500, 1000]
  // drawing extent in metres including the margins planSvg adds
  const ext = { w: p.width + 2.4, h: p.height + 3.3 }
  const scale = scales.find((s) => (ext.w * 1000) / s <= avail.w && (ext.h * 1000) / s <= avail.h) ?? 1000
  const { svg, W, H } = planSvg(p, exportPx(p, 140), { area: labels.area, scaleNote: `1:${scale} (A4)` })
  const png = await svgToPng(svg, W, H)
  const data = new Uint8Array(await png.arrayBuffer())
  const wMm = (ext.w * 1000) / scale
  const hMm = (W > 0 ? H / W : 1) * wMm
  pdf.addImage(data, 'PNG', 10, 10, wMm, hMm, undefined, 'FAST')
  return pdf.output('blob')
}

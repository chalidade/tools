// Shared by the bulk-document tools (mail-merge, slip-gaji, id-card): a data
// sheet read into plain-text rows, {{column}} filling, safe file names, a ZIP
// of results and the few drawing helpers they all need. Heavy libraries
// (exceljs, jszip, pdf-lib) stay dynamic imports.

import { tr } from '@/lib/i18n'
import { canvasBlob, decodeImage, newCanvas } from '@/lib/image'
import type { Table, Value } from '@/tools/merge-excel/table'

export interface Sheet {
  headers: string[]
  rows: Record<string, string>[]
}

const pad = (n: number) => String(n).padStart(2, '0')

/** A cell as the text a person sees: dates as YYYY-MM-DD, numbers without float noise. */
export function cellText(v: Value): string {
  if (v === null || v === undefined) return ''
  if (v instanceof Date) return `${v.getUTCFullYear()}-${pad(v.getUTCMonth() + 1)}-${pad(v.getUTCDate())}`
  if (typeof v === 'number') return String(Math.round(v * 1e9) / 1e9)
  return String(v).trim()
}

export function tableToSheet(t: Table): Sheet {
  const seen = new Map<string, number>()
  const headers = t.headers.map((h, i) => {
    const base = (h || '').trim() || `${tr('Kolom', 'Column')} ${i + 1}`
    const n = (seen.get(base) ?? 0) + 1
    seen.set(base, n)
    return n > 1 ? `${base} (${n})` : base
  })
  const rows = t.rows
    .map((r) => Object.fromEntries(headers.map((h, i) => [h, cellText(r[i] ?? null)])))
    .filter((r) => Object.values(r).some((v) => v !== ''))
  return { headers, rows }
}

/** Reads the first sheet of an Excel or CSV file. */
export async function readSheet(file: File): Promise<Sheet> {
  const { readFile } = await import('@/tools/merge-excel/io')
  const tables = await readFile(file)
  return tableToSheet(tables[0])
}

/** Replaces {{column}} (case and spacing insensitive) with the row's value; unknown names stay visible. */
export function fillTemplate(tpl: string, row: Record<string, string>): string {
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim()
  const map = new Map(Object.entries(row).map(([k, v]) => [norm(k), v]))
  return tpl.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (m, name: string) => map.get(norm(name)) ?? m)
}

/** File name made of the row's text: no path characters, no dots at the ends, at most 80 chars. */
export function fileSafe(name: string, fallback = 'dokumen') {
  const s = Array.from(name, (ch) => (ch.charCodeAt(0) < 32 ? ' ' : ch))
    .join('')
    .replace(/[\\/:*?"<>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 80)
  return s || fallback
}

/** Appends " (2)", " (3)" to repeated names (case-insensitive), keeping the extension. */
export function uniqueNames(names: string[]) {
  const seen = new Set<string>()
  return names.map((p) => {
    let out = p
    for (let n = 2; seen.has(out.toLowerCase()); n++) out = p.replace(/(\.[^./]+)?$/, ` (${n})$1`)
    seen.add(out.toLowerCase())
    return out
  })
}

export async function zipBlob(files: { name: string; data: Uint8Array }[]): Promise<Blob> {
  const { default: JSZip } = await import('jszip')
  const zip = new JSZip()
  const names = uniqueNames(files.map((f) => f.name))
  files.forEach((f, i) => zip.file(names[i], f.data))
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' })
}

/** The built-in PDF fonts only cover WinAnsi; anything else becomes "?" instead of throwing. */
export function winAnsi(s: string): string {
  const out: string[] = []
  for (const ch of s.normalize('NFC').replace(/\t/g, '    ')) {
    const c = ch.codePointAt(0)!
    if (c === 10) out.push('\n')
    else if (c === 0xa0) out.push(' ')
    else if (c >= 0x20 && c <= 0x7e) out.push(ch)
    else if (c >= 0xa1 && c <= 0xff) out.push(ch)
    else if ('€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'.includes(ch)) out.push(ch)
    else if (c === 0x2192) out.push('->')
    else out.push('?')
  }
  return out.join('')
}

export interface Measure {
  widthOfTextAtSize(text: string, size: number): number
}

/** Greedy word wrap to `maxW` points; keeps explicit line breaks and splits words longer than a line. */
export function wrapLines(font: Measure, text: string, size: number, maxW: number): string[] {
  const lines: string[] = []
  for (const para of text.split('\n')) {
    let line = ''
    for (const word of para.split(/ +/)) {
      let w = word
      const trial = line ? `${line} ${w}` : w
      if (font.widthOfTextAtSize(trial, size) <= maxW || !line) {
        line = trial
      } else {
        lines.push(line)
        line = w
      }
      while (font.widthOfTextAtSize(line, size) > maxW && line.length > 1) {
        let cut = line.length - 1
        while (cut > 1 && font.widthOfTextAtSize(line.slice(0, cut), size) > maxW) cut--
        lines.push(line.slice(0, cut))
        line = line.slice(cut)
      }
      w = ''
    }
    lines.push(line)
  }
  return lines
}

/** Largest size ≤ `size` (down to `min`) at which `text` fits on one line of `maxW` points. */
export function fitSize(font: Measure, text: string, size: number, maxW: number, min = 6) {
  let s = size
  while (s > min && font.widthOfTextAtSize(text, s) > maxW) s -= 0.5
  return s
}

export function hexRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  const n = m ? parseInt(m[1], 16) : 0
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

async function canvasBytes(c: HTMLCanvasElement, type: string, q?: number) {
  return new Uint8Array(await (await canvasBlob(c, type, q)).arrayBuffer())
}

/** A picked picture as PNG (logo) or JPEG (photo) bytes, at most `max` px; `cover` crops it to a w:h box. */
export async function imageBytes(file: File, o: { max: number; jpeg?: boolean; cover?: number }) {
  const img = await decodeImage(file)
  try {
    let sx = 0
    let sy = 0
    let sw = img.width
    let sh = img.height
    if (o.cover) {
      if (sw / sh > o.cover) {
        sw = sh * o.cover
        sx = (img.width - sw) / 2
      } else {
        sh = sw / o.cover
        sy = (img.height - sh) / 2
      }
    }
    const k = Math.min(1, o.max / Math.max(sw, sh))
    const c = newCanvas(Math.max(1, Math.round(sw * k)), Math.max(1, Math.round(sh * k)))
    const ctx = c.getContext('2d')!
    if (o.jpeg) {
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, c.width, c.height)
    }
    ctx.drawImage(img.source, sx, sy, sw, sh, 0, 0, c.width, c.height)
    return { bytes: await canvasBytes(c, o.jpeg ? 'image/jpeg' : 'image/png', 0.9), width: c.width, height: c.height }
  } finally {
    img.close()
  }
}

/** A QR code of `text` as PNG bytes (white background, quiet zone included). */
export async function qrPng(text: string, px = 400) {
  const { qrMatrix, toCanvas } = await import('@/tools/qr/render')
  const m = await qrMatrix(text, 'M')
  const c = await toCanvas(m, { fg: '#000000', bg: '#ffffff', margin: 2, style: 'square', logo: null }, px)
  return canvasBytes(c, 'image/png')
}

export function downloadCsvTemplate(headers: string[], example: string[][]) {
  const q = (s: string) => (/[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s)
  return new Blob(['﻿' + [headers, ...example].map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' })
}

export async function xlsxTemplate(headers: string[], example: string[][]): Promise<Blob> {
  const { buildWorkbook } = await import('@/tools/merge-excel/io')
  return buildWorkbook([{ name: 'Data', headers, rows: example }])
}

/** Merges PDF byte arrays into one document. */
export async function mergePdfs(parts: Uint8Array[]): Promise<Uint8Array> {
  const { PDFDocument } = await import('pdf-lib')
  const out = await PDFDocument.create()
  for (const p of parts) {
    const src = await PDFDocument.load(p)
    for (const pg of await out.copyPages(src, src.getPageIndices())) out.addPage(pg)
  }
  return out.save()
}

export interface BulkJob<R> {
  rows: R[]
  /** PDF bytes for these rows (one row for the ZIP mode, all of them for one file). */
  build: (rows: R[], index: number) => Promise<Uint8Array>
  /** File name without extension for a row. */
  name: (row: R, index: number) => string
  mode: 'zip' | 'one'
  oneName: string
  onProgress?: (done: number, total: number) => void
}

/** Runs a bulk job and returns the file to save. Yields to the page between rows. */
export async function runBulk<R>(job: BulkJob<R>): Promise<{ blob: Blob; fileName: string }> {
  if (job.mode === 'one') {
    const bytes = await job.build(job.rows, 0)
    job.onProgress?.(job.rows.length, job.rows.length)
    return { blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }), fileName: `${fileSafe(job.oneName)}.pdf` }
  }
  const files: { name: string; data: Uint8Array }[] = []
  for (const [i, row] of job.rows.entries()) {
    files.push({ name: `${fileSafe(job.name(row, i), `dokumen-${i + 1}`)}.pdf`, data: await job.build([row], i) })
    job.onProgress?.(i + 1, job.rows.length)
    if (i % 4 === 3) await new Promise((r) => setTimeout(r, 0))
  }
  return { blob: await zipBlob(files), fileName: `${fileSafe(job.oneName)}.zip` }
}

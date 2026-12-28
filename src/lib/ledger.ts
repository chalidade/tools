// Shared plumbing for the record-keeping tools (Catatan Keuangan, Utang
// Piutang, Kas): one-file backup and restore (photos travel inside as data
// URLs), an Excel export, a print/PDF page, and a reminder to back up,
// because clearing browser data deletes everything kept on the device.

import { downloadBlob } from '@/lib/download'
import { locale } from '@/lib/i18n'
import { PACKAGED } from '@/lib/packaged'

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
export { esc as escapeHtml }

// ---------------------------------------------------------------- backup

const BLOB = '__blob__'

async function blobToData(b: Blob) {
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result as string)
    r.onerror = () => reject(r.error)
    r.readAsDataURL(b)
  })
}

/** Deep copy with every Blob turned into `{ __blob__: dataUrl }`. */
async function pack(v: unknown): Promise<unknown> {
  if (v instanceof Blob) return { [BLOB]: await blobToData(v) }
  if (Array.isArray(v)) return Promise.all(v.map(pack))
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, x] of Object.entries(v)) out[k] = await pack(x)
    return out
  }
  return v
}

async function unpack(v: unknown): Promise<unknown> {
  if (Array.isArray(v)) return Promise.all(v.map(unpack))
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>
    if (typeof o[BLOB] === 'string' && (o[BLOB] as string).startsWith('data:')) return (await fetch(o[BLOB] as string)).blob()
    const out: Record<string, unknown> = {}
    for (const [k, x] of Object.entries(o)) out[k] = await unpack(x)
    return out
  }
  return v
}

/** Saves `data` as `<tool>-backup-YYYY-MM-DD.json` and remembers when. */
export async function saveBackup(tool: string, data: unknown) {
  const json = JSON.stringify({ tool, version: 1, savedAt: new Date().toISOString(), data: await pack(data) })
  downloadBlob(new Blob([json], { type: 'application/json' }), `${tool}-backup-${new Date().toISOString().slice(0, 10)}.json`)
  markBackedUp(tool)
}

export class WrongBackupError extends Error {}

/** Reads a backup made by `saveBackup` for the same tool. */
export async function readBackup<T>(tool: string, file: File): Promise<T> {
  let parsed: { tool?: string; data?: unknown }
  try {
    parsed = JSON.parse(await file.text())
  } catch {
    throw new WrongBackupError('not json')
  }
  if (parsed?.tool !== tool || parsed.data === undefined) throw new WrongBackupError('other tool')
  return (await unpack(parsed.data)) as T
}

const backupKey = (tool: string) => `${tool}:last-backup`

export function markBackedUp(tool: string) {
  try {
    localStorage.setItem(backupKey(tool), String(Date.now()))
  } catch {
    // storage blocked
  }
}

/** Days since the last backup, or null if never. */
export function daysSinceBackup(tool: string): number | null {
  try {
    const v = Number(localStorage.getItem(backupKey(tool)))
    return v > 0 ? Math.floor((Date.now() - v) / 86_400_000) : null
  } catch {
    return null
  }
}

// ---------------------------------------------------------------- exports

export type Cell = string | number | Date | null
export interface Sheet {
  name: string
  rows: Cell[][]
  /** Column indexes holding rupiah. */
  money?: number[]
}

/** A name Excel accepts: no reserved characters, at most 31 long, unlike the others in the file. */
function sheetName(name: string, used: Set<string>) {
  const base = name.replace(/[\\/?*[\]:]/g, ' ').replace(/^'+|'+$/g, '').trim() || 'Sheet'
  let out = base.slice(0, 31)
  for (let i = 2; used.has(out.toLowerCase()); i++) out = `${base.slice(0, 26)} (${i})`
  used.add(out.toLowerCase())
  return out
}

export async function saveXlsx(fileName: string, sheets: Sheet[]) {
  const { default: ExcelJS } = await import('exceljs')
  const wb = new ExcelJS.Workbook()
  const used = new Set(['history']) // reserved by Excel
  for (const s of sheets) {
    const ws = wb.addWorksheet(sheetName(s.name, used))
    for (const r of s.rows) ws.addRow(r)
    ws.getRow(1).font = { bold: true }
    for (const c of s.money ?? []) ws.getColumn(c + 1).numFmt = '#,##0'
    ws.columns.forEach((col) => {
      let w = 8
      col.eachCell?.({ includeEmpty: false }, (cell) => {
        w = Math.max(w, Math.min(50, String(cell.value ?? '').length + 2))
      })
      col.width = w
    })
  }
  const buf = await wb.xlsx.writeBuffer()
  downloadBlob(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), fileName)
}

/** Opens the print dialog for a simple HTML report (the browser can save it as PDF). */
export function printHtml(title: string, body: string) {
  const frame = document.createElement('iframe')
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'
  document.body.appendChild(frame)
  const doc = frame.contentDocument!
  doc.open()
  doc.write(
    `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>@page{size:A4;margin:14mm}body{font:12px system-ui,sans-serif;color:#000}h1{font-size:18px;margin:0 0 4px}h2{font-size:14px;margin:16px 0 6px}p{margin:0 0 8px;color:#444}table{width:100%;border-collapse:collapse;margin-bottom:8px}th,td{border-bottom:1px solid #ddd;padding:4px 6px;text-align:left}th{background:#f3f3f3}td.n,th.n{text-align:right;font-variant-numeric:tabular-nums}tfoot td{font-weight:600;border-top:2px solid #999}.foot{margin-top:16px;font-size:10px;color:#888}</style></head><body>${body}${PACKAGED ? '' : '<p class="foot">lab.covatom.com</p>'}</body></html>`,
  )
  doc.close()
  frame.contentWindow!.onafterprint = () => frame.remove()
  window.setTimeout(() => {
    frame.contentWindow!.focus()
    frame.contentWindow!.print()
    window.setTimeout(() => frame.remove(), 60_000)
  }, 200)
}

/** A plain HTML table for `printHtml`. Numbers in `money` columns are right-aligned rupiah. */
export function htmlTable(head: string[], rows: Cell[][], money: number[] = [], foot?: Cell[]) {
  const cell = (v: Cell, i: number, tag: 'td' | 'th') => {
    const m = money.includes(i)
    const text = v === null ? '' : v instanceof Date ? v.toLocaleDateString(locale()) : typeof v === 'number' && m ? `Rp ${Math.round(v).toLocaleString(locale())}` : String(v)
    return `<${tag}${m ? ' class="n"' : ''}>${esc(text)}</${tag}>`
  }
  return `<table><thead><tr>${head.map((h, i) => cell(h, i, 'th')).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((v, i) => cell(v, i, 'td')).join('')}</tr>`)
    .join('')}</tbody>${foot ? `<tfoot><tr>${foot.map((v, i) => cell(v, i, 'td')).join('')}</tr></tfoot>` : ''}</table>`
}

/** "2026-12-04" for today in local time. */
export const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

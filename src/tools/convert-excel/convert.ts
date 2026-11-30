// Excel ⇄ CSV ⇄ JSON. Reading and writing Excel/CSV reuse merge-excel's io
// (ExcelJS and JSZip load only when used); JSON is read and written here.

import { tr } from '@/lib/i18n'
import { buildWorkbook, readFile, UnreadableFileError, type OutSheet } from '../merge-excel/io'
import { fileNames, toTable, type Table, type Value } from '../merge-excel/table'

export type Out = 'xlsx' | 'csv' | 'json'
export type Separator = ',' | ';' | '\t'

export { UnreadableFileError }

/** CSV cells arrive as text: give numbers back their type, but keep "0812…" and "007" as text. */
export function typed(v: Value): Value {
  if (typeof v !== 'string') return v
  const s = v.trim()
  if (/^-?(0|[1-9]\d{0,14})(\.\d+)?$/.test(s)) return Number(s)
  return v
}

function jsonTables(name: string, data: unknown): Table[] {
  const one = (label: string, rows: unknown): Table | null => {
    if (!Array.isArray(rows) || !rows.length) return null
    if (rows.every((r) => Array.isArray(r))) return toTable(label, rows as Value[][], tr('Kolom', 'Column'))
    if (!rows.every((r) => r && typeof r === 'object')) return null
    const headers: string[] = []
    for (const r of rows as Record<string, unknown>[]) for (const k of Object.keys(r)) if (!headers.includes(k)) headers.push(k)
    const cell = (x: unknown): Value =>
      x === null || x === undefined ? null : typeof x === 'object' ? JSON.stringify(x) : (x as Value)
    return { name: label, headers, rows: (rows as Record<string, unknown>[]).map((r) => headers.map((h) => cell(r[h]))) }
  }
  // An array of rows, or { sheet: rows, … } as this tool writes for several sheets.
  const direct = one(name, data)
  if (direct) return [direct]
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const tables = Object.entries(data as Record<string, unknown>)
      .map(([k, rows]) => one(k, rows))
      .filter((t): t is Table => t !== null)
    if (tables.length) return tables
  }
  throw new UnreadableFileError()
}

export async function readAny(file: File): Promise<Table[]> {
  const base = file.name.replace(/\.[^.]+$/, '')
  if (/\.json$/i.test(file.name) || file.type === 'application/json') {
    let data: unknown
    try {
      data = JSON.parse((await file.text()).replace(/^﻿/, ''))
    } catch {
      throw new UnreadableFileError()
    }
    return jsonTables(base, data)
  }
  const tables = await readFile(file)
  if (/\.(csv|tsv|txt)$/i.test(file.name)) for (const t of tables) t.rows = t.rows.map((r) => r.map(typed))
  return tables
}

const field = (v: Value, sep: Separator) => {
  const s = v === null ? '' : v instanceof Date ? v.toISOString().slice(0, 10) : String(v)
  return s.includes(sep) || /["\r\n]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/** CSV with a BOM, so Excel opens accents and non-Latin text right. */
export function toCsv(t: OutSheet, sep: Separator) {
  const lines = [t.headers, ...t.rows].map((r) => r.map((v) => field(v, sep)).join(sep))
  return '﻿' + lines.join('\r\n') + '\r\n'
}

export function toJsonRows(t: OutSheet) {
  return t.rows.map((r) =>
    Object.fromEntries(t.headers.map((h, i) => [h, r[i] instanceof Date ? (r[i] as Date).toISOString() : (r[i] ?? null)])),
  )
}

/** The converted file: one workbook, one CSV/JSON, or a ZIP of CSVs (several sheets). */
export async function convertTables(
  tables: Table[],
  out: Out,
  opts: { sep: Separator; base: string },
): Promise<{ blob: Blob; name: string }> {
  if (out === 'xlsx') return { blob: await buildWorkbook(tables), name: `${opts.base}.xlsx` }
  if (out === 'json') {
    const data = tables.length === 1 ? toJsonRows(tables[0]) : Object.fromEntries(tables.map((t) => [t.name, toJsonRows(t)]))
    return { blob: new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), name: `${opts.base}.json` }
  }
  if (tables.length === 1) {
    return { blob: new Blob([toCsv(tables[0], opts.sep)], { type: 'text/csv;charset=utf-8' }), name: `${opts.base}.csv` }
  }
  const { default: JSZip } = await import('jszip')
  const zip = new JSZip()
  const names = fileNames(tables.map((t) => t.name), '.csv')
  tables.forEach((t, i) => zip.file(names[i], toCsv(t, opts.sep)))
  return { blob: await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' }), name: `${opts.base}-csv.zip` }
}

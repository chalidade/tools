// Reads a CSV or Excel file into a plain header + rows table (Excel through
// the spreadsheet reader of excel-to-pdf, loaded only when needed).

import type { Table } from './chart'
import { tableFromText } from './chart'

export async function tableFromFile(file: File): Promise<Table | null> {
  if (/\.(csv|tsv|txt)$/i.test(file.name) || file.type.startsWith('text/')) return tableFromText(await file.text())
  const { readSpreadsheet } = await import('@/tools/excel-to-pdf/convert')
  const book = await readSpreadsheet(file)
  const sheet = book.sheets[0]
  if (!sheet) return null
  const grid = sheet.rows.map((r) => r.filter((c) => !c.covered).map((c) => c.text.trim())).filter((r) => r.some(Boolean))
  if (grid.length < 2) return null
  const width = Math.max(...grid.map((r) => r.length))
  const pad = (r: string[]) => Array.from({ length: width }, (_, i) => r[i] ?? '')
  return { header: pad(grid[0]).map((h, i) => h || `Kolom ${i + 1}`), rows: grid.slice(1).map(pad) }
}

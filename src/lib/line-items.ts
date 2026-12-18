// Shared engine for "items × quantity × unit price" documents: a cost
// estimate (RAB), an electrical bill of quantities, a quotation or a service
// note. Rows live in sections (work groups); totals add optional overhead and
// VAT. Export goes through the ledger helpers (Excel with exceljs loaded on
// demand, PDF through the browser's print dialog). Everything stays local.

import { parseNumber } from '@/tools/persen/percent'
import { escapeHtml, printHtml, saveXlsx, type Cell } from '@/lib/ledger'
import { locale, tr } from '@/lib/i18n'

export interface LineItem {
  id: string
  name: string
  unit: string
  /** As typed, so "1,5" or "1.500" stay as the person wrote them. */
  qty: string
  price: string
}

export interface Section {
  id: string
  name: string
  items: LineItem[]
}

export interface Adjustments {
  /** Overhead & profit (jasa kontraktor), percent of the subtotal. */
  overhead: number
  /** VAT, percent of subtotal + overhead. */
  vat: number
}

const n = (s: string) => {
  const v = parseNumber(s)
  return Number.isFinite(v) && v > 0 ? v : 0
}

export const itemTotal = (it: LineItem) => n(it.qty) * n(it.price)
export const sectionTotal = (s: Section) => s.items.reduce((a, it) => a + itemTotal(it), 0)

export function totals(sections: Section[], adj: Adjustments) {
  const subtotal = sections.reduce((a, s) => a + sectionTotal(s), 0)
  const overhead = (subtotal * Math.max(0, adj.overhead)) / 100
  const vat = ((subtotal + overhead) * Math.max(0, adj.vat)) / 100
  const total = subtotal + overhead + vat
  return { subtotal, overhead, vat, total, rounded: Math.ceil(total / 1000) * 1000 }
}

/** I, II, III … for section headings. */
export function roman(k: number) {
  const map: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
  let out = ''
  for (const [v, s] of map)
    while (k >= v) {
      out += s
      k -= v
    }
  return out
}

export interface DocInfo {
  title: string
  /** Lines under the title (project, location, date). */
  lines: string[]
  fileBase: string
}

function rows(sections: Section[], adj: Adjustments) {
  const t = totals(sections, adj)
  const out: Cell[][] = []
  sections.forEach((s, i) => {
    out.push([roman(i + 1), s.name || tr('Tanpa nama', 'Untitled'), null, null, null, null])
    s.items.forEach((it, j) => out.push([j + 1, it.name, n(it.qty), it.unit, n(it.price), itemTotal(it)]))
    out.push([null, `${tr('Jumlah', 'Subtotal')} ${roman(i + 1)}`, null, null, null, sectionTotal(s)])
  })
  const foot: [string, number][] = [[tr('Jumlah', 'Subtotal'), t.subtotal]]
  if (adj.overhead > 0) foot.push([`${tr('Jasa/overhead', 'Overhead')} ${adj.overhead}%`, t.overhead])
  if (adj.vat > 0) foot.push([`${tr('PPN', 'VAT')} ${adj.vat}%`, t.vat])
  foot.push([tr('Total', 'Total'), t.total], [tr('Dibulatkan', 'Rounded'), t.rounded])
  return { out, foot }
}

const head = () => [tr('No', 'No'), tr('Uraian pekerjaan', 'Description'), tr('Volume', 'Qty'), tr('Satuan', 'Unit'), tr('Harga satuan', 'Unit price'), tr('Jumlah harga', 'Amount')]

export async function exportXlsx(info: DocInfo, sections: Section[], adj: Adjustments) {
  const { out, foot } = rows(sections, adj)
  const sheet: Cell[][] = [[info.title], ...info.lines.map((l) => [l]), [], head(), ...out, [], ...foot.map(([k, v]) => [null, k, null, null, null, v])]
  // saveXlsx bolds row 1 (the title); money columns get thousands separators.
  await saveXlsx(`${info.fileBase}.xlsx`, [{ name: 'RAB', rows: sheet, money: [4, 5] }])
}

export function printDoc(info: DocInfo, sections: Section[], adj: Adjustments) {
  const { out, foot } = rows(sections, adj)
  const money = (v: Cell) => (typeof v === 'number' ? Math.round(v).toLocaleString(locale()) : '')
  const qty = (v: Cell) => (typeof v === 'number' ? v.toLocaleString(locale(), { maximumFractionDigits: 3 }) : '')
  const body = out
    .map((r) => {
      const isHead = typeof r[0] === 'string'
      const isSub = r[0] === null
      const cls = isHead ? ' style="font-weight:600;background:#f6f6f6"' : isSub ? ' style="font-weight:600"' : ''
      return `<tr${cls}><td>${escapeHtml(String(r[0] ?? ''))}</td><td>${escapeHtml(String(r[1] ?? ''))}</td><td class="n">${qty(r[2])}</td><td>${escapeHtml(String(r[3] ?? ''))}</td><td class="n">${money(r[4])}</td><td class="n">${money(r[5])}</td></tr>`
    })
    .join('')
  const tail = foot.map(([k, v]) => `<tr><td></td><td colspan="4" style="font-weight:600">${escapeHtml(k)}</td><td class="n" style="font-weight:600">${money(v)}</td></tr>`).join('')
  const html = `<h1>${escapeHtml(info.title)}</h1>${info.lines.map((l) => `<p>${escapeHtml(l)}</p>`).join('')}<table><thead><tr>${head()
    .map((h, i) => `<th${i >= 4 || i === 2 ? ' class="n"' : ''}>${escapeHtml(h)}</th>`)
    .join('')}</tr></thead><tbody>${body}${tail}</tbody></table>`
  printHtml(info.title, html)
}

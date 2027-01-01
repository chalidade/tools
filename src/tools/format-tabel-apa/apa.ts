// APA 7 table helpers: number formatting (fixed decimals, no leading zero
// for statistics that cannot exceed 1), the table as HTML for Word/Docs
// (only horizontal rules: above and below the header and at the bottom),
// copying it as rich text, and a .docx with the same layout.

export interface ApaTable { number: string; title: string; head: string[]; rows: string[][]; note: string; align: ('l' | 'c')[] }

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

export function formatCell(raw: string, dp: number, noLead: boolean): string {
  const s = raw.trim()
  const m = s.match(/^([<>=]?\s*)(-?)(\d+(?:[.,]\d+)?)(\*{0,3})$/)
  if (!m) return s
  const v = Number(m[3].replace(',', '.'))
  let out = v.toFixed(dp)
  if (noLead && Math.abs(v) < 1) out = out.replace(/^0(?=\.)/, '')
  return `${m[1]}${m[2] && v !== 0 ? '−' : ''}${out}${m[4]}`
}

/** True when every numeric cell of the column lies within −1…1 (r, p, β …). */
export const boundedColumn = (rows: string[][], j: number) => {
  const nums = rows.map((r) => r[j]?.trim().replace(/^[<>=]\s*/, '').replace(/\*+$/, '')).filter((c) => c && /^-?\d+(?:[.,]\d+)?$/.test(c)).map((c) => Number(c!.replace(',', '.')))
  return nums.length > 0 && nums.every((v) => Math.abs(v) <= 1)
}

export function apaHtml(t: ApaTable, font = 'Times New Roman') {
  const cell = (s: string, j: number, tag: 'th' | 'td', extra = '') => `<${tag} style="padding:2pt 8pt;text-align:${t.align[j] === 'l' ? 'left' : 'center'};font-weight:normal;vertical-align:top;${extra}">${esc(s)}</${tag}>`
  const line = '1px solid #000'
  return `<div style="font-family:'${font}',serif;font-size:12pt;color:#000"><p style="margin:0;font-weight:bold">${esc(t.number)}</p><p style="margin:0 0 6pt;font-style:italic">${esc(t.title)}</p><table style="border-collapse:collapse;font-family:'${font}',serif;font-size:12pt"><thead><tr>${t.head.map((h, j) => cell(h, j, 'th', `border-top:${line};border-bottom:${line}`)).join('')}</tr></thead><tbody>${t.rows.map((r, i) => `<tr>${t.head.map((_, j) => cell(r[j] ?? '', j, 'td', i === t.rows.length - 1 ? `border-bottom:${line}` : '')).join('')}</tr>`).join('')}</tbody></table>${t.note.trim() ? `<p style="margin:6pt 0 0"><i>Note.</i> ${esc(t.note.replace(/^(Note|Catatan)\.\s*/i, ''))}</p>` : ''}</div>`
}

export async function copyRich(html: string, text: string) {
  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })])
  } else await navigator.clipboard.writeText(text)
}

export async function apaDocx(t: ApaTable, noteWord = 'Note'): Promise<Blob> {
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType } = await import('docx')
  const font = 'Times New Roman'
  const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }
  const rule = { style: BorderStyle.SINGLE, size: 6, color: '000000' }
  const run = (text: string, o: { bold?: boolean; italics?: boolean } = {}) => new TextRun({ text, font, size: 24, ...o })
  const cell = (s: string, j: number, top: boolean, bottom: boolean) => new TableCell({ borders: { top: top ? rule : none, bottom: bottom ? rule : none, left: none, right: none }, children: [new Paragraph({ alignment: t.align[j] === 'l' ? AlignmentType.LEFT : AlignmentType.CENTER, children: [run(s)] })] })
  const table = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none },
    rows: [
      new TableRow({ tableHeader: true, children: t.head.map((h, j) => cell(h, j, true, true)) }),
      ...t.rows.map((r, i) => new TableRow({ children: t.head.map((_, j) => cell(r[j] ?? '', j, false, i === t.rows.length - 1)) })),
    ],
  })
  const doc = new Document({ sections: [{ children: [
    new Paragraph({ children: [run(t.number, { bold: true })] }),
    new Paragraph({ spacing: { after: 120 }, children: [run(t.title, { italics: true })] }),
    table,
    ...(t.note.trim() ? [new Paragraph({ spacing: { before: 120 }, children: [run(`${noteWord}.`, { italics: true }), run(` ${t.note.replace(/^(Note|Catatan)\.\s*/i, '')}`)] })] : []),
  ] }] })
  return Packer.toBlob(doc)
}

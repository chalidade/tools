// A tiny document model for tools that hand out a teacher's or office
// document (question papers, lesson plans): headings, paragraphs, lists and
// tables, written to Word (docx, loaded on demand) or printed to PDF through
// the browser. Everything is built on the device.

import { escapeHtml, printHtml } from '@/lib/ledger'

export type Block =
  | { kind: 'title'; text: string }
  | { kind: 'h'; text: string }
  | { kind: 'p'; text: string; bold?: boolean; italic?: boolean }
  | { kind: 'list'; items: string[]; ordered?: boolean; start?: number }
  | { kind: 'table'; rows: string[][]; header?: boolean; widths?: number[] }
  | { kind: 'break' }

const FONT = 'Times New Roman'

export async function docxBlob(blocks: Block[]): Promise<Blob> {
  const d = await import('docx')
  const { Document, Packer, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, WidthType, HeadingLevel } = d
  const run = (text: string, o: { bold?: boolean; italic?: boolean; size?: number } = {}) =>
    // Line breaks inside a text become breaks in the run.
    text.split('\n').map((t, i) => new TextRun({ text: t, font: FONT, size: o.size ?? 24, bold: o.bold, italics: o.italic, break: i ? 1 : undefined }))
  const kids: (InstanceType<typeof Paragraph> | InstanceType<typeof Table>)[] = []
  for (const b of blocks) {
    if (b.kind === 'title') kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: run(b.text, { bold: true, size: 28 }) }))
    else if (b.kind === 'h') kids.push(new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 }, children: run(b.text, { bold: true, size: 24 }) }))
    else if (b.kind === 'p') kids.push(new Paragraph({ spacing: { after: 120 }, children: run(b.text, b) }))
    else if (b.kind === 'list')
      b.items.forEach((it, i) =>
        kids.push(new Paragraph({ indent: { left: 400, hanging: 400 }, spacing: { after: 80 }, children: run(`${b.ordered ? `${(b.start ?? 1) + i}.` : '•'}\t${it}`) })),
      )
    else if (b.kind === 'table') {
      const total = (b.widths ?? b.rows[0]?.map(() => 1) ?? [1]).reduce((a, c) => a + c, 0)
      kids.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: b.rows.map(
            (r, ri) =>
              new TableRow({
                children: r.map(
                  (c, ci) =>
                    new TableCell({
                      width: { size: Math.round(((b.widths?.[ci] ?? 1) / total) * 100), type: WidthType.PERCENTAGE },
                      children: [new Paragraph({ children: run(c, { bold: b.header && ri === 0, size: 22 }) })],
                    }),
                ),
              }),
          ),
        }),
      )
      kids.push(new Paragraph({ children: [] }))
    } else kids.push(new Paragraph({ pageBreakBefore: true, children: [] }))
  }
  const doc = new Document({ sections: [{ properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children: kids }] })
  return Packer.toBlob(doc)
}

export function printBlocks(title: string, blocks: Block[]) {
  const e = (s: string) => escapeHtml(s).replace(/\n/g, '<br>')
  const html = blocks
    .map((b) => {
      if (b.kind === 'title') return `<h1 style="text-align:center">${e(b.text)}</h1>`
      if (b.kind === 'h') return `<h2>${e(b.text)}</h2>`
      if (b.kind === 'p') return `<p style="color:#000${b.bold ? ';font-weight:600' : ''}${b.italic ? ';font-style:italic' : ''}">${e(b.text)}</p>`
      if (b.kind === 'list') return `<${b.ordered ? `ol start="${b.start ?? 1}"` : 'ul'} style="padding-left:22px">${b.items.map((i) => `<li style="margin:3px 0">${e(i)}</li>`).join('')}</${b.ordered ? 'ol' : 'ul'}>`
      if (b.kind === 'table')
        return `<table style="border:1px solid #999">${b.rows.map((r, ri) => `<tr>${r.map((c) => `<${b.header && ri === 0 ? 'th' : 'td'} style="border:1px solid #999;vertical-align:top">${e(c)}</${b.header && ri === 0 ? 'th' : 'td'}>`).join('')}</tr>`).join('')}</table>`
      return '<div style="break-after:page"></div>'
    })
    .join('')
  printHtml(title, `<style>body{font:13px 'Times New Roman',serif}h1{font-size:17px}h2{font-size:14px;margin:14px 0 6px}</style>${html}`)
}

// A tiny document model for tools that hand out a teacher's or office
// document (question papers, lesson plans): headings, paragraphs, lists and
// tables, written to Word (docx, loaded on demand) or printed to PDF through
// the browser. Everything is built on the device.

import { escapeHtml, printHtml } from '@/lib/ledger'
import type { Block } from './docx-blocks'

export { docxBlob, type Block } from './docx-blocks'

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

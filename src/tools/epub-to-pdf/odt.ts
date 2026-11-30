// OpenDocument Text (.odt, LibreOffice/OpenOffice) → sanitized HTML for the
// paper-page renderer: headings, paragraphs with bold/italic/underline, lists,
// tables, line breaks, and embedded pictures. Page layout, fonts and colours
// of the original are not reproduced.

import { renderHtml } from '../markdown-to-pdf/render'
import { NotEpubError, type Book } from './epub'

const TEXT = 'urn:oasis:names:tc:opendocument:xmlns:text:1.0'
const STYLE = 'urn:oasis:names:tc:opendocument:xmlns:style:1.0'
const FO = 'urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0'
const XLINK = 'http://www.w3.org/1999/xlink'
const MIME: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp' }

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export async function readOdt(file: File): Promise<Book> {
  const { default: JSZip } = await import('jszip')
  let zip: InstanceType<typeof JSZip>
  try {
    zip = await JSZip.loadAsync(await file.arrayBuffer())
  } catch {
    throw new NotEpubError()
  }
  const xml = await zip.file('content.xml')?.async('string')
  if (!xml) throw new NotEpubError()
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  if (doc.querySelector('parsererror')) throw new NotEpubError()

  // Automatic styles say which spans are bold/italic/underlined.
  const marks = new Map<string, string[]>()
  for (const s of Array.from(doc.getElementsByTagNameNS(STYLE, 'style'))) {
    const props = s.getElementsByTagNameNS(STYLE, 'text-properties')[0]
    if (!props) continue
    const m: string[] = []
    if (props.getAttributeNS(FO, 'font-weight') === 'bold') m.push('strong')
    if (props.getAttributeNS(FO, 'font-style') === 'italic') m.push('em')
    const u = props.getAttributeNS(STYLE, 'text-underline-style')
    if (u && u !== 'none') m.push('u')
    if (m.length) marks.set(s.getAttributeNS(STYLE, 'name') ?? '', m)
  }

  async function picture(el: Element) {
    const href = el.getAttributeNS(XLINK, 'href') ?? ''
    const f = zip.file(href)
    const ext = href.split('.').pop()?.toLowerCase() ?? ''
    return f && MIME[ext] ? `<img src="data:${MIME[ext]};base64,${await f.async('base64')}" alt="">` : ''
  }

  async function inline(node: Node): Promise<string> {
    let out = ''
    for (const n of Array.from(node.childNodes)) {
      if (n.nodeType === Node.TEXT_NODE) out += esc(n.nodeValue ?? '')
      if (n.nodeType !== Node.ELEMENT_NODE) continue
      const el = n as Element
      switch (el.localName) {
        case 's': out += '&nbsp;'.repeat(Number(el.getAttributeNS(TEXT, 'c') ?? 1)); break
        case 'tab': out += '&emsp;'; break
        case 'line-break': out += '<br>'; break
        case 'image': out += await picture(el); break
        case 'note': break // footnotes: left out rather than dropped into the middle of a sentence
        case 'a': {
          const href = el.getAttributeNS(XLINK, 'href') ?? ''
          out += `<a href="${esc(href)}">${await inline(el)}</a>`
          break
        }
        case 'span': {
          const tags = marks.get(el.getAttributeNS(TEXT, 'style-name') ?? '') ?? []
          out += tags.map((t) => `<${t}>`).join('') + (await inline(el)) + tags.reverse().map((t) => `</${t}>`).join('')
          break
        }
        default: out += await inline(el)
      }
    }
    return out
  }

  async function block(node: Element): Promise<string> {
    let out = ''
    for (const el of Array.from(node.children)) {
      switch (el.localName) {
        case 'h': {
          const level = Math.min(6, Math.max(1, Number(el.getAttributeNS(TEXT, 'outline-level') ?? 1)))
          out += `<h${level}>${await inline(el)}</h${level}>`
          break
        }
        case 'p': {
          const body = await inline(el)
          const pStyle = marks.get(el.getAttributeNS(TEXT, 'style-name') ?? '') ?? []
          out += `<p>${pStyle.map((t) => `<${t}>`).join('')}${body || '&nbsp;'}${pStyle.reverse().map((t) => `</${t}>`).join('')}</p>`
          break
        }
        case 'list': {
          const items = Array.from(el.children).filter((c) => c.localName === 'list-item' || c.localName === 'list-header')
          let lis = ''
          for (const li of items) lis += `<li>${(await block(li)).replace(/^<p>([\s\S]*)<\/p>$/, '$1')}</li>`
          out += `<ul>${lis}</ul>`
          break
        }
        case 'table': {
          let rows = ''
          for (const row of Array.from(el.getElementsByTagNameNS('*', 'table-row'))) {
            let cells = ''
            for (const c of Array.from(row.children).filter((x) => x.localName === 'table-cell')) {
              const span = c.getAttribute('table:number-columns-spanned')
              cells += `<td${span ? ` colspan="${Number(span)}"` : ''}>${await block(c)}</td>`
            }
            rows += `<tr>${cells}</tr>`
          }
          out += `<table>${rows}</table>`
          break
        }
        case 'frame': case 'section': case 'index-body': case 'table-of-content': case 'list-item':
          out += el.localName === 'frame' ? await inline(el) : await block(el)
          break
        case 'soft-page-break': break
        default:
          if (el.children.length) out += await block(el)
      }
    }
    return out
  }

  const text = doc.getElementsByTagNameNS('urn:oasis:names:tc:opendocument:xmlns:office:1.0', 'text')[0]
  if (!text) throw new NotEpubError()
  const html = await renderHtml(`<body>${await block(text)}</body>`)
  return { title: file.name.replace(/\.odt$/i, ''), chapters: [html] }
}

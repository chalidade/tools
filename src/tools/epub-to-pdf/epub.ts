// Reads an EPUB (a ZIP of XHTML chapters) into sanitized chapter HTML for the
// paper-page renderer of markdown-to-pdf. Pictures inside the book become
// data: URLs; the book's own CSS, scripts and anything remote are dropped.

import { renderHtml } from '../markdown-to-pdf/render'

export interface Book {
  title: string
  chapters: string[]
}

export class NotEpubError extends Error {}

const MIME: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml' }

/** `href` relative to the file at `from` (both paths inside the ZIP). */
function resolve(from: string, href: string) {
  const parts = from.split('/').slice(0, -1)
  for (const p of decodeURIComponent(href.split('#')[0]).split('/')) {
    if (p === '..') parts.pop()
    else if (p !== '.' && p) parts.push(p)
  }
  return parts.join('/')
}

export async function readEpub(file: File, onProgress?: (done: number, total: number) => void): Promise<Book> {
  const { default: JSZip } = await import('jszip')
  let zip: InstanceType<typeof JSZip>
  try {
    zip = await JSZip.loadAsync(await file.arrayBuffer())
  } catch {
    throw new NotEpubError()
  }
  const parseXml = (s: string) => new DOMParser().parseFromString(s, 'application/xml')
  const container = await zip.file('META-INF/container.xml')?.async('string')
  const opfPath = container && parseXml(container).querySelector('rootfile')?.getAttribute('full-path')
  const opfText = opfPath && (await zip.file(opfPath)?.async('string'))
  if (!opfPath || !opfText) throw new NotEpubError()
  const opf = parseXml(opfText)

  const title = opf.getElementsByTagNameNS('*', 'title')[0]?.textContent?.trim() || file.name.replace(/\.epub$/i, '')
  const manifest = new Map<string, { href: string; type: string }>()
  for (const item of Array.from(opf.getElementsByTagNameNS('*', 'item'))) {
    manifest.set(item.getAttribute('id') ?? '', { href: resolve(opfPath, item.getAttribute('href') ?? ''), type: item.getAttribute('media-type') ?? '' })
  }
  const spine = Array.from(opf.getElementsByTagNameNS('*', 'itemref'))
    .filter((r) => r.getAttribute('linear') !== 'no')
    .map((r) => manifest.get(r.getAttribute('idref') ?? ''))
    .filter((m): m is { href: string; type: string } => !!m && /html/.test(m.type))
  if (!spine.length) throw new NotEpubError()

  const images = new Map<string, string>()
  async function dataUrl(path: string) {
    if (images.has(path)) return images.get(path)!
    const f = zip.file(path)
    const ext = path.split('.').pop()?.toLowerCase() ?? ''
    const url = f && MIME[ext] && ext !== 'svg' ? `data:${MIME[ext]};base64,${await f.async('base64')}` : ''
    images.set(path, url)
    return url
  }

  const chapters: string[] = []
  for (const [i, item] of spine.entries()) {
    const text = await zip.file(item.href)?.async('string')
    onProgress?.(i + 1, spine.length)
    if (!text) continue
    let doc = new DOMParser().parseFromString(text, 'application/xhtml+xml')
    if (doc.querySelector('parsererror')) doc = new DOMParser().parseFromString(text, 'text/html')
    // Pictures: <img src> and SVG <image href> (covers are often the latter).
    for (const img of Array.from(doc.querySelectorAll('img'))) {
      img.setAttribute('src', await dataUrl(resolve(item.href, img.getAttribute('src') ?? '')))
    }
    for (const image of Array.from(doc.getElementsByTagNameNS('http://www.w3.org/2000/svg', 'image'))) {
      const href = image.getAttribute('href') ?? image.getAttributeNS('http://www.w3.org/1999/xlink', 'href') ?? ''
      const img = doc.createElementNS('http://www.w3.org/1999/xhtml', 'img')
      img.setAttribute('src', await dataUrl(resolve(item.href, href)))
      img.setAttribute('alt', '')
      image.closest('svg')?.replaceWith(img)
    }
    const body = doc.body ?? doc.getElementsByTagName('body')[0]
    if (!body) continue
    const html = await renderHtml(`<body>${body.innerHTML}</body>`)
    if (html.replace(/<[^>]*>/g, '').trim() || /<img/i.test(html)) chapters.push(html)
  }
  if (!chapters.length) throw new NotEpubError()
  return { title, chapters }
}

/**
 * html2canvas cannot draw one canvas taller than ~32k px, and a long chapter
 * can be. Moves the top-level blocks of any section taller than `maxPages`
 * pages into follow-up sections, so each snapshot stays small.
 */
export function splitTall(section: HTMLElement, pageH: number, maxPages = 8) {
  const limit = pageH * maxPages
  if (section.offsetHeight <= limit) return [section]
  // Measure everything first: moving a block shifts the ones after it.
  const kids = (Array.from(section.children) as HTMLElement[]).map((el) => ({ el, top: el.offsetTop, bottom: el.offsetTop + el.offsetHeight }))
  const out = [section]
  let current = section
  let start = kids[0]?.top ?? 0
  let count = 0
  for (const { el, top, bottom } of kids) {
    if (bottom - start > limit && count > 0) {
      const next = section.cloneNode(false) as HTMLElement
      current.after(next)
      out.push(next)
      current = next
      start = top
      count = 0
    }
    if (current !== section) current.appendChild(el)
    count++
  }
  return out
}

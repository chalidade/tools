const BULLETS = ['•', '◦', '▪']

/**
 * html2canvas paints no list markers, and Tailwind's preflight switches the
 * native ones off anyway — so bullets and numbers vanished from previews and
 * image PDFs. This writes each marker into the text itself (in a span with
 * `markerClass`, when given) and turns the native one off, so the preview, the
 * image PDF and the print all show the same markers. An `li` whose list or
 * itself says `list-style-type: none`, or that has `data-no-marker`, is left
 * alone.
 */
export function textListMarkers(html: string, markerClass?: string) {
  if (!/<li[\s>]/i.test(html)) return html
  const doc = new DOMParser().parseFromString(html, 'text/html')
  for (const li of doc.querySelectorAll('li')) {
    const list = li.parentElement
    if (!list) continue
    const declared = li.style.listStyleType || list.style.listStyleType
    li.style.listStyleType = 'none'
    if (declared === 'none' || li.hasAttribute('data-no-marker')) continue

    let marker: string
    if (list.tagName === 'OL' || /decimal|alpha|roman/.test(declared)) {
      const siblings = Array.from(list.children).filter((c) => c.tagName === 'LI')
      const start = Number(list.getAttribute('start'))
      const index = siblings.indexOf(li) + (Number.isFinite(start) && list.hasAttribute('start') ? start : 1)
      const type = list.getAttribute('type') ?? ''
      if (/alpha/.test(declared) || type === 'a') marker = `${String.fromCharCode(96 + index)}.`
      else if (type === 'A' || /upper-alpha|upper-latin/.test(declared)) marker = `${String.fromCharCode(64 + index)}.`
      else marker = `${index}.`
    } else {
      // Nested lists step through • ◦ ▪ like the browser default.
      let depth = 0
      for (let p = list.parentElement?.closest('ul'); p; p = p.parentElement?.closest('ul')) depth++
      marker = declared === 'circle' ? '◦' : declared === 'square' ? '▪' : BULLETS[depth % BULLETS.length]
    }

    const span = doc.createElement('span')
    if (markerClass) {
      span.className = markerClass
      span.textContent = marker
    } else span.textContent = `${marker} `
    li.insertBefore(span, li.firstChild)
  }
  return doc.body.innerHTML
}

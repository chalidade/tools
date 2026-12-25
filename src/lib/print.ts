const MARK = 'toowl-print-area'

const paper = (orientation: 'portrait' | 'landscape') => `@page { size: A4 ${orientation}; margin: 10mm; }`

/** Black on white whatever the theme, for the printed element. */
const INK = `.${MARK} { color: #000; background: #fff; }
  .${MARK} * { color: #000 !important; background: transparent !important; border-color: #bbb !important; box-shadow: none !important; }
  .${MARK} .print-red, .${MARK} .print-red * { color: #c40000 !important; }
  .${MARK} .print-amber, .${MARK} .print-amber * { color: #b45309 !important; }
  .${MARK} .print-hide { display: none !important; }`

/**
 * Prints one element of the page alone (no header, footer or controls), on
 * A4 in the given orientation, black on white whatever the theme (mark
 * text that must stay coloured with `print-red` / `print-amber`). The style
 * lives only for the print dialog.
 */
export function printElement(el: HTMLElement, orientation: 'portrait' | 'landscape' = 'portrait') {
  const root = el.getRootNode()
  if (root instanceof ShadowRoot) return printFromShadow(el, root, orientation)
  el.classList.add(MARK)
  const style = document.createElement('style')
  style.textContent = `@media print {
  ${paper(orientation)}
  body * { visibility: hidden !important; }
  .${MARK}, .${MARK} * { visibility: visible !important; }
  .${MARK} { position: absolute; inset: 0 auto auto 0; width: 100%; }
  ${INK}
}`
  document.head.append(style)
  const done = () => {
    el.classList.remove(MARK)
    style.remove()
    window.removeEventListener('afterprint', done)
  }
  window.addEventListener('afterprint', done)
  window.print()
  // Browsers without afterprint (or where print() returns at once) still clean up.
  setTimeout(done, 60_000)
}

/**
 * A packaged tool lives in a shadow root, which a style on the page cannot
 * reach. Its element is copied, with the tool's own styles, into a hidden
 * frame that is printed instead of the page around it.
 */
function printFromShadow(el: HTMLElement, root: ShadowRoot, orientation: 'portrait' | 'landscape') {
  const frame = document.createElement('iframe')
  // As wide as the paper, so the layout is right before the print dialog opens.
  frame.style.cssText = `position:fixed;left:-10000px;top:0;border:0;width:${orientation === 'portrait' ? 720 : 1050}px;height:1000px`
  document.body.append(frame)
  const doc = frame.contentDocument!
  const style = doc.createElement('style')
  style.textContent = `${paper(orientation)} body { margin: 0; background: #fff; }`
  doc.head.append(style)
  doc.title = document.title
  // Tailwind's @property rules only work at document level (see packages/_shared/define-element.tsx).
  const properties = document.getElementById('chalidade-tools-properties')
  if (properties) doc.head.append(doc.importNode(properties, true))
  const shadow = doc.body.appendChild(doc.createElement('div')).attachShadow({ mode: 'open' })
  for (const s of root.querySelectorAll('style')) shadow.append(doc.importNode(s, true))
  const ink = doc.createElement('style')
  ink.textContent = INK
  const copy = doc.importNode(el, true)
  copy.classList.add(MARK)
  shadow.append(ink, copy)

  const win = frame.contentWindow!
  win.addEventListener('afterprint', () => frame.remove())
  setTimeout(() => {
    win.focus()
    win.print()
    setTimeout(() => frame.remove(), 60_000)
  }, 200)
}

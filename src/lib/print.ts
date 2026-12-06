/**
 * Prints one element of the page alone (no header, footer or controls), on
 * A4 in the given orientation, black on white whatever the theme (mark
 * text that must stay coloured with `print-red` / `print-amber`). The style
 * lives only for the print dialog.
 */
export function printElement(el: HTMLElement, orientation: 'portrait' | 'landscape' = 'portrait') {
  const mark = 'toowl-print-area'
  el.classList.add(mark)
  const style = document.createElement('style')
  style.textContent = `@media print {
  @page { size: A4 ${orientation}; margin: 10mm; }
  body * { visibility: hidden !important; }
  .${mark}, .${mark} * { visibility: visible !important; }
  .${mark} { position: absolute; inset: 0 auto auto 0; width: 100%; color: #000; background: #fff; }
  .${mark} * { color: #000 !important; background: transparent !important; border-color: #bbb !important; box-shadow: none !important; }
  .${mark} .print-red, .${mark} .print-red * { color: #c40000 !important; }
  .${mark} .print-amber, .${mark} .print-amber * { color: #b45309 !important; }
  .${mark} .print-hide { display: none !important; }
}`
  document.head.append(style)
  const done = () => {
    el.classList.remove(mark)
    style.remove()
    window.removeEventListener('afterprint', done)
  }
  window.addEventListener('afterprint', done)
  window.print()
  // Browsers without afterprint (or where print() returns at once) still clean up.
  setTimeout(done, 60_000)
}

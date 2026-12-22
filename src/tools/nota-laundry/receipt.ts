// Prints a narrow thermal-printer receipt (58 or 80 mm roll) through a
// hidden iframe; A4 printers get the same text in a box at the top-left.

export function printReceipt(title: string, body: string, widthMm: 58 | 80) {
  const frame = document.createElement('iframe')
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'
  document.body.appendChild(frame)
  const doc = frame.contentDocument!
  doc.open()
  doc.write(
    `<!doctype html><html><head><meta charset="utf-8"><title>${title.replace(/</g, '')}</title><style>@page{size:${widthMm}mm auto;margin:2mm}body{margin:0;width:${widthMm - 6}mm;font:${widthMm === 58 ? 10 : 11}px/1.35 ui-monospace,Menlo,Consolas,monospace;color:#000}h1{font-size:1.3em;text-align:center;margin:0}.c{text-align:center}.r{text-align:right}hr{border:0;border-top:1px dashed #000;margin:4px 0}table{width:100%;border-collapse:collapse}td{vertical-align:top;padding:0}td.n{text-align:right;white-space:nowrap}.b{font-weight:700}.big{font-size:1.25em;font-weight:700}p{margin:2px 0}</style></head><body>${body}</body></html>`,
  )
  doc.close()
  frame.contentWindow!.onafterprint = () => frame.remove()
  window.setTimeout(() => {
    frame.contentWindow!.focus()
    frame.contentWindow!.print()
    window.setTimeout(() => frame.remove(), 60_000)
  }, 200)
}

/** "YYYY-MM-DD" + days, local time. */
export function addDaysIso(iso: string, days: number) {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Phone number for a wa.me link (0812… → 62812…). */
export const waNumber = (phone: string) => phone.replace(/\D/g, '').replace(/^0/, '62')

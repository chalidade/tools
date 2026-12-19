// Prints a sheet of fixed-size labels (mm) on A4 through a hidden iframe.

export function printLabels(title: string, labels: string[], w: number, h: number, css = '') {
  const frame = document.createElement('iframe')
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'
  document.body.appendChild(frame)
  const doc = frame.contentDocument!
  doc.open()
  doc.write(
    `<!doctype html><html><head><meta charset="utf-8"><title>${title.replace(/</g, '')}</title><style>@page{size:A4;margin:8mm}body{margin:0;font-family:system-ui,Arial,sans-serif;color:#000}.sheet{display:flex;flex-wrap:wrap;gap:2mm}.lb{width:${w}mm;height:${h}mm;box-sizing:border-box;border:0.2mm dashed #999;overflow:hidden;break-inside:avoid;page-break-inside:avoid}${css}</style></head><body><div class="sheet">${labels.map((l) => `<div class="lb">${l}</div>`).join('')}</div></body></html>`,
  )
  doc.close()
  frame.contentWindow!.onafterprint = () => frame.remove()
  window.setTimeout(() => {
    frame.contentWindow!.focus()
    frame.contentWindow!.print()
  }, 300)
}

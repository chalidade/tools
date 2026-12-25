// Turns a scene's SVG string into a PNG or a one-page PDF. The SVG is drawn on a
// canvas through an <img> (so it has no outside references), then the PNG is
// placed on a page of the same shape. pdf-lib is a dynamic import.

export async function svgToPng(svg: string, width: number, height: number, scale = 2): Promise<Blob> {
  // Browsers cap canvas area; shrink the scale for very large drawings.
  const k = Math.max(0.25, Math.min(scale, 16000 / Math.max(width, height), Math.sqrt(120_000_000 / (width * height))))
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const img = new Image()
    img.decoding = 'async'
    await new Promise<void>((ok, bad) => {
      img.onload = () => ok()
      img.onerror = () => bad(new Error('svg'))
      img.src = url
    })
    const c = document.createElement('canvas')
    c.width = Math.max(1, Math.round(width * k))
    c.height = Math.max(1, Math.round(height * k))
    const ctx = c.getContext('2d')!
    ctx.drawImage(img, 0, 0, c.width, c.height)
    return await new Promise<Blob>((ok, bad) => c.toBlob((b) => (b ? ok(b) : bad(new Error('png'))), 'image/png'))
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function svgToPdf(svg: string, width: number, height: number): Promise<Blob> {
  const { PDFDocument } = await import('pdf-lib')
  const png = await svgToPng(svg, width, height, 2)
  const doc = await PDFDocument.create()
  const img = await doc.embedPng(new Uint8Array(await png.arrayBuffer()))
  // 1 px = 0.75 pt, and a page may not pass 14 400 pt.
  const k = Math.min(0.75, 14000 / Math.max(width, height))
  const page = doc.addPage([width * k, height * k])
  page.drawImage(img, { x: 0, y: 0, width: width * k, height: height * k })
  return new Blob([(await doc.save()) as BlobPart], { type: 'application/pdf' })
}

export const svgBlob = (svg: string) => new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })

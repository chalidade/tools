// Tracing worksheets: each line of text becomes rows of dotted letters on
// four-line handwriting guides, the first copy solid grey as the model.
// Drawn on an A4 canvas (150 dpi) so the preview and the PDF are the same.

export const PAGE_W = 1240
export const PAGE_H = 1754

export interface SheetOpts {
  lines: string[]
  /** Letter height (cap height) in mm. */
  sizeMm: number
  /** Rows per text line. */
  repeat: number
  title: string
  showName: boolean
  /** CSS font family. */
  font: string
  labels: { name: string; date: string }
}

const MM = PAGE_W / 210

/** Draws the sheets, one A4 canvas per page. Needs a browser. */
export function drawSheets(o: SheetOpts): HTMLCanvasElement[] {
  const pages: HTMLCanvasElement[] = []
  const margin = 15 * MM
  const cap = o.sizeMm * MM
  const rowH = cap * 2.1
  let c: HTMLCanvasElement | null = null
  let ctx: CanvasRenderingContext2D | null = null
  let y = 0
  const newPage = () => {
    c = document.createElement('canvas')
    c.width = PAGE_W
    c.height = PAGE_H
    ctx = c.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, PAGE_W, PAGE_H)
    y = margin
    ctx.fillStyle = '#111'
    ctx.font = `600 ${6 * MM}px sans-serif`
    ctx.textBaseline = 'top'
    if (o.title) {
      ctx.fillText(o.title, margin, y)
      y += 9 * MM
    }
    if (o.showName) {
      ctx.font = `${4 * MM}px sans-serif`
      ctx.fillText(`${o.labels.name}: ______________________    ${o.labels.date}: ____________`, margin, y)
      y += 9 * MM
    }
    pages.push(c)
  }
  newPage()
  const rows: string[] = o.lines.flatMap((l) => Array.from({ length: Math.max(1, o.repeat) }, () => l))
  rows.forEach((text, i) => {
    if (y + rowH > PAGE_H - margin) newPage()
    const x = ctx!
    const base = y + cap * 1.45
    const top = base - cap
    const xh = base - cap * 0.5
    const desc = base + cap * 0.45
    x.setLineDash([])
    x.strokeStyle = '#9ca3af'
    x.lineWidth = 2
    for (const ly of [top, base]) {
      x.beginPath()
      x.moveTo(margin, ly)
      x.lineTo(PAGE_W - margin, ly)
      x.stroke()
    }
    x.strokeStyle = '#d1d5db'
    x.setLineDash([10, 8])
    for (const ly of [xh, desc]) {
      x.beginPath()
      x.moveTo(margin, ly)
      x.lineTo(PAGE_W - margin, ly)
      x.stroke()
    }
    // Fit the text: font size so capitals reach the top line.
    x.font = `${cap / 0.72}px ${o.font}`
    x.textBaseline = 'alphabetic'
    const isFirst = i % Math.max(1, o.repeat) === 0
    // Repeat short words along the row.
    const unit = text + '   '
    const uw = x.measureText(unit).width
    const avail = PAGE_W - margin * 2
    const reps = text.length <= 3 && uw > 0 ? Math.max(1, Math.floor(avail / uw)) : 1
    const line = reps > 1 ? unit.repeat(reps).trimEnd() : text
    let fs = cap / 0.72
    while (x.measureText(line).width > avail && fs > 10) {
      fs *= 0.95
      x.font = `${fs}px ${o.font}`
    }
    x.setLineDash([3, 6])
    x.lineCap = 'round'
    x.lineWidth = Math.max(2, cap * 0.05)
    x.strokeStyle = '#6b7280'
    if (isFirst) {
      x.fillStyle = '#d1d5db'
      x.fillText(line, margin + 6, base)
    }
    x.strokeText(line, margin + 6, base)
    y += rowH
  })
  return pages
}

// Pure layout helpers for the comparison PDF report (no libraries).

import type { Line, Piece } from '../text-diff/diff.ts'

export interface Measure {
  widthOfTextAtSize(text: string, size: number): number
}

export interface Placed {
  text: string
  op: Piece['op']
  x: number
}

/** Wraps a paragraph's pieces into rows (each a list of placed chunks) no wider than `maxW`. */
export function layoutPieces(font: Measure, pieces: Piece[], size: number, maxW: number): Placed[][] {
  const rows: Placed[][] = [[]]
  let x = 0
  const newRow = () => {
    rows.push([])
    x = 0
  }
  for (const p of pieces) {
    for (const chunk of p.text.match(/\s+|\S+/g) ?? []) {
      let rest = chunk
      while (rest) {
        const row = rows[rows.length - 1]
        const blank = /^\s+$/.test(rest)
        const w = font.widthOfTextAtSize(rest, size)
        if (x + w <= maxW) {
          if (!(blank && row.length === 0)) {
            row.push({ text: rest, op: p.op, x })
            x += w
          }
          break
        }
        if (blank) {
          if (row.length) newRow()
          break
        }
        if (row.length) {
          newRow()
          continue
        }
        // One word wider than a line: cut it.
        let cut = rest.length - 1
        while (cut > 1 && font.widthOfTextAtSize(rest.slice(0, cut), size) > maxW) cut--
        row.push({ text: rest.slice(0, cut), op: p.op, x: 0 })
        newRow()
        rest = rest.slice(cut)
      }
    }
  }
  return rows.filter((r) => r.length > 0)
}

export interface ReportItem {
  /** A folded stretch of identical paragraphs. */
  skipped?: number
  line?: Line
}

/** Keeps changed paragraphs plus one identical paragraph of context on each side; folds longer identical runs. */
export function reportItems(lines: Line[]): ReportItem[] {
  const out: ReportItem[] = []
  for (let i = 0; i < lines.length; ) {
    if (lines[i].op !== 'eq') {
      out.push({ line: lines[i++] })
      continue
    }
    let j = i
    while (j < lines.length && lines[j].op === 'eq') j++
    const head = i === 0 ? 0 : 1
    const tail = j === lines.length ? 0 : 1
    if (j - i <= head + tail + 1) for (let k = i; k < j; k++) out.push({ line: lines[k] })
    else {
      for (let k = 0; k < head; k++) out.push({ line: lines[i + k] })
      out.push({ skipped: j - i - head - tail })
      for (let k = 0; k < tail; k++) out.push({ line: lines[j - tail + k] })
    }
    i = j
  }
  return out
}

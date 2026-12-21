// Saddle-stitch imposition: which page goes on the left and right of the
// front and back of every sheet, so that printing double-sided and folding
// gives the book in order. Long documents can be split into signatures
// (sections of a few sheets each, folded separately and stacked, as for a
// sewn or glued book). Pages are 1-based; null is a blank.

export interface Sheet {
  signature: number
  front: [number | null, number | null]
  back: [number | null, number | null]
}

export interface Plan {
  sheets: Sheet[]
  /** Total pages after padding (multiple of 4). */
  total: number
  blanks: number
  signatures: number
}

/**
 * @param pages document pages
 * @param sheetsPerSignature 0 = one signature (a single folded booklet)
 * @param blanksFront blank pages before page 1 (e.g. inside cover)
 * @param keepBackCover pad with blanks before the last page, so it stays the back cover
 */
export function impose(pages: number, sheetsPerSignature = 0, blanksFront = 0, keepBackCover = true): Plan {
  const seq: (number | null)[] = [...Array<null>(blanksFront).fill(null), ...Array.from({ length: pages }, (_, i) => i + 1)]
  const total = Math.max(4, Math.ceil(seq.length / 4) * 4)
  const pad = total - seq.length
  if (keepBackCover && pages > 1) seq.splice(seq.length - 1, 0, ...Array<null>(pad).fill(null))
  else seq.push(...Array<null>(pad).fill(null))
  const per = sheetsPerSignature > 0 ? sheetsPerSignature * 4 : total
  const sheets: Sheet[] = []
  let signature = 0
  for (let start = 0; start < total; start += per) {
    const p = Math.min(per, total - start)
    const at = (i: number) => seq[start + i]
    for (let i = 0; i < p / 4; i++) sheets.push({ signature, front: [at(p - 1 - 2 * i), at(2 * i)], back: [at(2 * i + 1), at(p - 2 - 2 * i)] })
    signature++
  }
  return { sheets, total, blanks: pad + blanksFront, signatures: signature }
}

/** Page order for "2 pages per sheet" printing: front L, front R, back L, back R… (0 = blank). */
export const printOrder = (plan: Plan) => plan.sheets.flatMap((s) => [...s.front, ...s.back]).map((p) => p ?? 0)

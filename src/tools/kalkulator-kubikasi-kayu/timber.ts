// Timber volume, without the UI.

/** m³ of one piece: thickness and width in cm, length in m. */
export const pieceM3 = (thickness: number, width: number, length: number) => (thickness / 100) * (width / 100) * length

export interface TimberRow {
  /** cm */
  thickness: number
  /** cm */
  width: number
  /** m */
  length: number
  /** Whole pieces; a fraction is rounded down. */
  count: number
}

/** Volume of a list in m³, with waste (percent) and the cost at a price per m³. */
export function timberTotal(rows: TimberRow[], wastePercent = 0, pricePerM3 = 0) {
  const volumes = rows.map((r) => pieceM3(r.thickness, r.width, r.length) * Math.floor(r.count))
  const net = volumes.reduce((a, b) => a + b, 0)
  const gross = net * (1 + wastePercent / 100)
  return { volumes, net, gross, cost: gross * pricePerM3 }
}

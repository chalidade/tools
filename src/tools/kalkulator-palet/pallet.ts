// Carton layout on one pallet layer: every carton upright, either
// orientation, in one block or two blocks (the pallet split along its
// length or width with the other orientation in the remainder). Returns
// the placement that fits the most cartons, as rectangles to draw.

export interface Box { x: number; y: number; w: number; h: number; rot: boolean }
export interface Layout { count: number; boxes: Box[]; pattern: string }

function grid(x0: number, y0: number, W: number, H: number, w: number, h: number, rot: boolean): Box[] {
  const nx = Math.floor(W / w + 1e-9), ny = Math.floor(H / h + 1e-9)
  const out: Box[] = []
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) out.push({ x: x0 + i * w, y: y0 + j * h, w, h, rot })
  return out
}

export function bestLayer(L: number, W: number, l: number, w: number): Layout {
  if (!(L > 0 && W > 0 && l > 0 && w > 0)) return { count: 0, boxes: [], pattern: '' }
  const cands: Layout[] = []
  cands.push({ boxes: grid(0, 0, L, W, l, w, false), count: 0, pattern: 'A' })
  cands.push({ boxes: grid(0, 0, L, W, w, l, true), count: 0, pattern: 'B' })
  // Split along the length: k columns of one orientation, the rest rotated.
  for (const [a, b, ra] of [[l, w, false], [w, l, true]] as const) {
    for (let k = 1; k * a < L; k++) cands.push({ boxes: [...grid(0, 0, k * a, W, a, b, ra), ...grid(k * a, 0, L - k * a, W, b, a, !ra)], count: 0, pattern: 'mixL' })
    for (let k = 1; k * b < W; k++) cands.push({ boxes: [...grid(0, 0, L, k * b, a, b, ra), ...grid(0, k * b, L, W - k * b, b, a, !ra)], count: 0, pattern: 'mixW' })
  }
  for (const c of cands) c.count = c.boxes.length
  return cands.reduce((best, c) => (c.count > best.count ? c : best))
}

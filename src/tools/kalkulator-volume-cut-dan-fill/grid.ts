// Cut and fill on a grid of spot heights (rows × columns, spacing dx × dy)
// against a design surface (a plane: level at the first point plus a slope
// along x and y). Each cell takes its four corners: all cut or all fill →
// area × mean depth; mixed → the usual split, cut = A·(Σh⁺)² / (4·Σ|h|),
// fill = A·(Σh⁻)² / (4·Σ|h|).

export function parseGrid(text: string) {
  const rows = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.split(/[\s,;\t]+/).map((x) => parseFloat(x.replace(',', '.'))))
  const cols = Math.min(...rows.map((r) => r.length))
  const ok = rows.length >= 2 && cols >= 2 && rows.every((r) => r.slice(0, cols).every(Number.isFinite))
  return ok ? rows.map((r) => r.slice(0, cols)) : null
}

export function cutFill(z: number[][], dx: number, dy: number, design: number, sx = 0, sy = 0) {
  const R = z.length, C = z[0].length
  const d = (i: number, j: number) => design + (sx / 100) * j * dx - (sy / 100) * i * dy
  const h = z.map((row, i) => row.map((v, j) => v - d(i, j)))
  const A = dx * dy
  let cut = 0, fill = 0
  const cells: { cut: number; fill: number }[][] = []
  for (let i = 0; i < R - 1; i++) {
    const line: { cut: number; fill: number }[] = []
    for (let j = 0; j < C - 1; j++) {
      const c = [h[i][j], h[i][j + 1], h[i + 1][j], h[i + 1][j + 1]]
      const pos = c.reduce((a, v) => a + Math.max(0, v), 0)
      const neg = c.reduce((a, v) => a + Math.max(0, -v), 0)
      let cc = 0, ff = 0
      if (neg === 0) cc = (A * pos) / 4
      else if (pos === 0) ff = (A * neg) / 4
      else {
        cc = (A * pos * pos) / (4 * (pos + neg))
        ff = (A * neg * neg) / (4 * (pos + neg))
      }
      cut += cc
      fill += ff
      line.push({ cut: cc, fill: ff })
    }
    cells.push(line)
  }
  // Level where cut ≈ fill for a flat design: corner weights 1, edges 2, inside 4.
  let ws = 0, wz = 0
  z.forEach((row, i) => row.forEach((v, j) => { const w = (i === 0 || i === R - 1 ? 1 : 2) * (j === 0 || j === C - 1 ? 1 : 2); ws += w; wz += w * v }))
  return { cut, fill, cells, h, area: A * (R - 1) * (C - 1), balance: wz / ws }
}

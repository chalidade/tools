export interface Cell {
  mine: boolean
  open: boolean
  flag: boolean
  n: number
}
export interface Board {
  w: number
  h: number
  mines: number
  cells: Cell[]
  placed: boolean
  lost: boolean
}

export const LEVELS = { easy: { w: 9, h: 9, mines: 10 }, medium: { w: 16, h: 16, mines: 40 }, hard: { w: 24, h: 16, mines: 70 } } as const

export const newBoard = (w: number, h: number, mines: number): Board => ({
  w, h, mines, placed: false, lost: false,
  cells: Array.from({ length: w * h }, () => ({ mine: false, open: false, flag: false, n: 0 })),
})

export function neighbours(b: Board, i: number): number[] {
  const x = i % b.w
  const y = Math.floor(i / b.w)
  const out: number[] = []
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue
    const nx = x + dx
    const ny = y + dy
    if (nx >= 0 && ny >= 0 && nx < b.w && ny < b.h) out.push(ny * b.w + nx)
  }
  return out
}

/** Mines go in after the first tap, never on that cell or next to it. */
function place(b: Board, safe: number, r: (n: number) => number) {
  const banned = new Set([safe, ...neighbours(b, safe)])
  const free = b.cells.map((_, i) => i).filter((i) => !banned.has(i))
  const count = Math.min(b.mines, free.length)
  for (let k = 0; k < count; k++) {
    const j = k + r(free.length - k)
    ;[free[k], free[j]] = [free[j], free[k]]
    b.cells[free[k]].mine = true
  }
  b.cells.forEach((c, i) => (c.n = neighbours(b, i).filter((j) => b.cells[j].mine).length))
  b.placed = true
}

export function reveal(prev: Board, i: number, r: (n: number) => number): Board {
  if (prev.lost || prev.cells[i].open || prev.cells[i].flag) return prev
  const b: Board = { ...prev, cells: prev.cells.map((c) => ({ ...c })) }
  if (!b.placed) place(b, i, r)
  if (b.cells[i].mine) {
    b.lost = true
    b.cells.forEach((c) => c.mine && (c.open = true))
    return b
  }
  const stack = [i]
  while (stack.length) {
    const k = stack.pop()!
    const c = b.cells[k]
    if (c.open || c.flag) continue
    c.open = true
    if (c.n === 0) stack.push(...neighbours(b, k))
  }
  return b
}

export function toggleFlag(b: Board, i: number): Board {
  if (b.lost || b.cells[i].open) return b
  const cells = b.cells.map((c, k) => (k === i ? { ...c, flag: !c.flag } : c))
  return { ...b, cells }
}

export const isWon = (b: Board) => !b.lost && b.placed && b.cells.every((c) => c.mine || c.open)
export const flagsLeft = (b: Board) => b.mines - b.cells.filter((c) => c.flag).length

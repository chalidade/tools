import { randomInt } from '../undian/draw'
import { shuffle } from '../bingo/bingo'

// ---------- Sudoku ----------
export type Grid = number[] // 81 cells, 0 = empty

function ok(g: Grid, i: number, v: number) {
  const r = Math.floor(i / 9)
  const c = i % 9
  for (let k = 0; k < 9; k++) {
    if (g[r * 9 + k] === v || g[k * 9 + c] === v) return false
  }
  const br = r - (r % 3)
  const bc = c - (c % 3)
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (g[(br + a) * 9 + bc + b] === v) return false
  return true
}

function fill(g: Grid): boolean {
  const i = g.indexOf(0)
  if (i < 0) return true
  for (const v of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
    if (ok(g, i, v)) {
      g[i] = v
      if (fill(g)) return true
      g[i] = 0
    }
  }
  return false
}

/** Number of solutions, stopping at `limit`. */
export function countSolutions(g: Grid, limit = 2): number {
  const a = [...g]
  let n = 0
  const go = () => {
    if (n >= limit) return
    // Most constrained empty cell first.
    let best = -1
    let bestOpts: number[] = []
    for (let i = 0; i < 81; i++) {
      if (a[i]) continue
      const o = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => ok(a, i, v))
      if (best < 0 || o.length < bestOpts.length) {
        best = i
        bestOpts = o
        if (o.length <= 1) break
      }
    }
    if (best < 0) {
      n++
      return
    }
    for (const v of bestOpts) {
      a[best] = v
      go()
      if (n >= limit) break
    }
    a[best] = 0
  }
  go()
  return n
}

export type Level = 'easy' | 'medium' | 'hard'
const CLUES: Record<Level, number> = { easy: 42, medium: 34, hard: 28 }

export function sudoku(level: Level): { puzzle: Grid; solution: Grid } {
  const solution: Grid = Array(81).fill(0)
  fill(solution)
  const puzzle = [...solution]
  let clues = 81
  for (const i of shuffle(Array.from({ length: 81 }, (_, k) => k))) {
    if (clues <= CLUES[level]) break
    const keep = puzzle[i]
    puzzle[i] = 0
    if (countSolutions(puzzle) !== 1) puzzle[i] = keep
    else clues--
  }
  return { puzzle, solution }
}

// ---------- Word search ----------
const DIRS: [number, number][] = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]]
const clean = (w: string) => w.toUpperCase().replace(/[^A-Z]/g, '')

export interface WordSearch { size: number; grid: string[][]; solved: string[][]; placed: string[]; skipped: string[] }

export function wordSearch(words: string[], size: number, diagonals = true): WordSearch {
  const list = [...new Set(words.map(clean).filter((w) => w.length >= 2 && w.length <= size))].sort((a, b) => b.length - a.length)
  const grid: string[][] = Array.from({ length: size }, () => Array(size).fill(''))
  const placed: string[] = []
  const skipped: string[] = []
  const dirs = diagonals ? DIRS : DIRS.slice(0, 2)
  for (const w of list) {
    let done = false
    for (let tries = 0; tries < 200 && !done; tries++) {
      const [dr, dc] = dirs[randomInt(dirs.length)]
      const r0 = randomInt(size)
      const c0 = randomInt(size)
      const r1 = r0 + dr * (w.length - 1)
      const c1 = c0 + dc * (w.length - 1)
      if (r1 < 0 || r1 >= size || c1 < 0 || c1 >= size) continue
      let fits = true
      for (let k = 0; k < w.length && fits; k++) {
        const cell = grid[r0 + dr * k][c0 + dc * k]
        fits = cell === '' || cell === w[k]
      }
      if (!fits) continue
      for (let k = 0; k < w.length; k++) grid[r0 + dr * k][c0 + dc * k] = w[k]
      placed.push(w)
      done = true
    }
    if (!done) skipped.push(w)
  }
  const solved = grid.map((r) => [...r])
  for (const r of grid) for (let c = 0; c < size; c++) if (!r[c]) r[c] = String.fromCharCode(65 + randomInt(26))
  return { size, grid, solved, placed, skipped }
}

// ---------- Crossword ----------
export interface Entry { word: string; clue: string; r: number; c: number; across: boolean; n: number }
export interface Crossword { rows: number; cols: number; cells: (string | null)[][]; entries: Entry[]; skipped: string[] }

export function crossword(items: { word: string; clue: string }[]): Crossword {
  const list = items.map((x) => ({ word: clean(x.word), clue: x.clue })).filter((x) => x.word.length >= 2).sort((a, b) => b.word.length - a.word.length)
  const S = 40
  const g: (string | null)[][] = Array.from({ length: S }, () => Array(S).fill(null))
  const placed: { word: string; clue: string; r: number; c: number; across: boolean }[] = []
  const skipped: string[] = []
  const at = (r: number, c: number) => (r < 0 || c < 0 || r >= S || c >= S ? null : g[r][c])

  function canPlace(w: string, r: number, c: number, across: boolean): boolean {
    const dr = across ? 0 : 1
    const dc = across ? 1 : 0
    if (at(r - dr, c - dc) || at(r + dr * w.length, c + dc * w.length)) return false
    let cross = 0
    for (let k = 0; k < w.length; k++) {
      const rr = r + dr * k
      const cc = c + dc * k
      if (rr < 0 || cc < 0 || rr >= S || cc >= S) return false
      const cur = g[rr][cc]
      if (cur) {
        if (cur !== w[k]) return false
        cross++
      } else if (at(rr + dc, cc + dr) || at(rr - dc, cc - dr)) return false
    }
    return cross > 0 || placed.length === 0
  }
  const put = (x: { word: string; clue: string }, r: number, c: number, across: boolean) => {
    for (let k = 0; k < x.word.length; k++) g[r + (across ? 0 : k)][c + (across ? k : 0)] = x.word[k]
    placed.push({ ...x, r, c, across })
  }
  list.forEach((x, idx) => {
    if (idx === 0) return put(x, 20, 20 - Math.floor(x.word.length / 2), true)
    for (const p of shuffle([...placed])) {
      const cands: [number, number, boolean][] = []
      for (let i = 0; i < x.word.length; i++)
        for (let j = 0; j < p.word.length; j++) {
          if (x.word[i] !== p.word[j]) continue
          const across = !p.across
          const r = p.across ? p.r - i : p.r + j
          const c = p.across ? p.c + j : p.c - i
          cands.push([r, c, across])
        }
      for (const [r, c, a] of shuffle(cands)) if (canPlace(x.word, r, c, a)) return put(x, r, c, a)
    }
    skipped.push(x.word)
  })
  if (!placed.length) return { rows: 0, cols: 0, cells: [], entries: [], skipped }
  const minR = Math.min(...placed.map((p) => p.r))
  const minC = Math.min(...placed.map((p) => p.c))
  const maxR = Math.max(...placed.map((p) => p.r + (p.across ? 0 : p.word.length - 1)))
  const maxC = Math.max(...placed.map((p) => p.c + (p.across ? p.word.length - 1 : 0)))
  const rows = maxR - minR + 1
  const cols = maxC - minC + 1
  const cells = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => g[r + minR][c + minC]))
  // Number the starts in reading order.
  const starts = new Map<string, number>()
  const entries: Entry[] = placed.map((p) => ({ ...p, r: p.r - minR, c: p.c - minC, n: 0 }))
  const keys = [...new Set(entries.map((e) => e.r * 1000 + e.c))].sort((a, b) => a - b)
  keys.forEach((k, i) => starts.set(String(k), i + 1))
  for (const e of entries) e.n = starts.get(String(e.r * 1000 + e.c))!
  entries.sort((a, b) => a.n - b.n)
  return { rows, cols, cells, entries, skipped }
}

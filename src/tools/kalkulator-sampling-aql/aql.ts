// Single sampling plans for normal inspection by attributes (the tables of
// ISO 2859-1 / ANSI Z1.4): lot size and inspection level → code letter →
// sample size; the master table's accept/reject numbers follow its
// diagonals, so they are computed from the row and AQL column instead of
// being stored cell by cell.

export const LEVELS = ['S-1', 'S-2', 'S-3', 'S-4', 'I', 'II', 'III'] as const
export type Level = (typeof LEVELS)[number]

/** Upper lot size of each band and its code letters for S-1, S-2, S-3, S-4, I, II, III. */
const BANDS: [number, string][] = [
  [8, 'AAAAAAB'], [15, 'AAAAABC'], [25, 'AABBBCD'], [50, 'ABBCCDE'], [90, 'BBCCCEF'], [150, 'BBCDDFG'], [280, 'BCDEEGH'],
  [500, 'BCDEFHJ'], [1200, 'CCEFGJK'], [3200, 'CDEGHKL'], [10000, 'CDFGJLM'], [35000, 'CDFHKMN'], [150000, 'DEGJLNP'], [500000, 'DEGJMPQ'], [Infinity, 'DEHKNQR'],
]
export const LETTERS = 'ABCDEFGHJKLMNPQR'
export const SIZES = [2, 3, 5, 8, 13, 20, 32, 50, 80, 125, 200, 315, 500, 800, 1250, 2000]
/** AQL columns (percent nonconforming) from 0.010 to 10, the R10 steps of the standard. */
export const AQLS = [0.01, 0.015, 0.025, 0.04, 0.065, 0.1, 0.15, 0.25, 0.4, 0.65, 1, 1.5, 2.5, 4, 6.5, 10]
/** Acceptance numbers along the diagonals, starting where row + column = 14; null = the arrow gaps. */
const DIAG: (number | null | 'up' | 'down')[] = ['down', 0, 'up', 'down', 1, 2, 3, 5, 7, 10, 14, 21]

export function codeLetter(lot: number, level: Level) {
  const band = BANDS.find(([max]) => lot <= max)!
  return band[1][LEVELS.indexOf(level)]
}

type Cell = { ac: number } | 'up' | 'down'
function cell(row: number, col: number): Cell {
  const d = row + col - 13 // 0 = just left of the Ac 0 diagonal
  if (d <= 0) return 'down'
  if (d >= DIAG.length) return 'up'
  const v = DIAG[d]
  return typeof v === 'number' ? { ac: v } : (v as 'up' | 'down')
}

export interface Plan { letter: string; n: number; ac: number; re: number; moved: boolean; all: boolean }

/** The sampling plan, following the arrows to the first row with numbers. */
export function plan(lot: number, level: Level, aql: number): Plan | null {
  const col = AQLS.indexOf(aql)
  if (col < 0 || lot < 2) return null
  const start = LETTERS.indexOf(codeLetter(lot, level))
  let row = start
  let dir: 'up' | 'down' | null = null
  for (let i = 0; i < 40; i++) {
    const c = cell(row, col)
    if (typeof c === 'object') {
      const n = SIZES[row]
      return { letter: LETTERS[row], n: Math.min(n, lot), ac: c.ac, re: c.ac + 1, moved: row !== start, all: n >= lot }
    }
    // Row A has nothing above it: an up arrow there reads as down, as in the table.
    dir = c === 'up' && row === 0 ? 'down' : (dir ?? c)
    row += dir === 'down' ? 1 : -1
    if (row < 0 || row >= SIZES.length) return null
  }
  return null
}

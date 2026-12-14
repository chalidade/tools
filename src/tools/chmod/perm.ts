// Unix permission maths: 12 bits = setuid, setgid, sticky + rwx for user, group, other.

export const ROLES = ['user', 'group', 'other'] as const
export const BITS = ['r', 'w', 'x'] as const

/** mode → [[r,w,x] ×3] */
export const toGrid = (mode: number): boolean[][] =>
  [6, 3, 0].map((s) => [4, 2, 1].map((b) => ((mode >> s) & b) !== 0))

export const fromGrid = (g: boolean[][], special: number): number =>
  g.reduce((m, row, i) => m | (((row[0] ? 4 : 0) | (row[1] ? 2 : 0) | (row[2] ? 1 : 0)) << (6 - 3 * i)), 0) | (special << 9)

export const octal = (mode: number) => (mode & 0o7777).toString(8).padStart(mode > 0o777 ? 4 : 3, '0')

/** rwxr-xr-x with s/S/t/T for special bits, like `ls -l`. */
export function symbolic(mode: number): string {
  let s = ''
  for (let i = 0; i < 3; i++) {
    const sh = 6 - 3 * i
    const r = (mode >> sh) & 4 ? 'r' : '-'
    const w = (mode >> sh) & 2 ? 'w' : '-'
    let x = (mode >> sh) & 1 ? 'x' : '-'
    const sp = i === 0 ? 0o4000 : i === 1 ? 0o2000 : 0o1000
    if (mode & sp) x = i === 2 ? (x === 'x' ? 't' : 'T') : x === 'x' ? 's' : 'S'
    s += r + w + x
  }
  return s
}

/** Reads "755", "0755", "rwxr-xr-x" or "-rwxr-xr-x" → mode, or null. */
export function parseMode(input: string): number | null {
  const s = input.trim()
  if (/^[0-7]{3,4}$/.test(s)) return parseInt(s, 8)
  const m = /^[-dlcbps]?([r-][w-][xsS-])([r-][w-][xsS-])([r-][w-][xtT-])$/.exec(s)
  if (!m) return null
  let mode = 0
  for (let i = 0; i < 3; i++) {
    const [r, w, x] = m[i + 1]
    const sh = 6 - 3 * i
    if (r === 'r') mode |= 4 << sh
    if (w === 'w') mode |= 2 << sh
    if (x === 'x' || x === 's' || x === 't') mode |= 1 << sh
    if (x === 's' || x === 'S') mode |= i === 0 ? 0o4000 : 0o2000
    if (x === 't' || x === 'T') mode |= 0o1000
    if ((i === 0 && x === 't') || (i === 1 && x === 't') || (i === 2 && (x === 's' || x === 'S'))) return null
  }
  return mode
}

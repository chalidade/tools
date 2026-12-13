// Rules for the lighter board games: draughts (dam), congklak, snakes and
// ladders and tic-tac-toe. Pure functions, no DOM.

// ------------------------------------------------------------------ dam (draughts)
// 8×8, dark squares ((row+col) odd). White ('w', kings 'W') starts at the bottom
// and moves up. Capturing is compulsory, men may capture backwards, kings fly
// (Russian/Brazilian style); a man that reaches the far row mid-capture goes on
// as a king.

export type Dam = string[] // 64 entries: '', 'w', 'W', 'b', 'B'
export interface DamMove {
  path: number[]
  captured: number[]
}

export function damStart(): Dam {
  const b: Dam = Array(64).fill('')
  for (let i = 0; i < 64; i++) {
    const r = i >> 3
    const c = i & 7
    if ((r + c) % 2 === 1) {
      if (r < 3) b[i] = 'b'
      else if (r > 4) b[i] = 'w'
    }
  }
  return b
}

const DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]]
const ownerOf = (p: string) => (p ? p.toLowerCase() : '')

function capturesFrom(b: Dam, from: number, side: string, king: boolean, taken: number[]): DamMove[] {
  const out: DamMove[] = []
  const r0 = from >> 3
  const c0 = from & 7
  for (const [dr, dc] of DIRS) {
    let r = r0 + dr
    let c = c0 + dc
    if (king) while (r >= 0 && r < 8 && c >= 0 && c < 8 && !b[r * 8 + c]) { r += dr; c += dc }
    if (r < 0 || r > 7 || c < 0 || c > 7) continue
    const victim = r * 8 + c
    if (!b[victim] || ownerOf(b[victim]) === side || taken.includes(victim)) continue
    let lr = r + dr
    let lc = c + dc
    while (lr >= 0 && lr < 8 && lc >= 0 && lc < 8 && !b[lr * 8 + lc]) {
      const land = lr * 8 + lc
      const nowKing = king || lr === (side === 'w' ? 0 : 7)
      const nextTaken = [...taken, victim]
      // The square we left counts as empty again while chaining.
      const saved = b[from]
      b[from] = ''
      const more = capturesFrom(b, land, side, nowKing, nextTaken)
      b[from] = saved
      if (more.length) for (const m of more) out.push({ path: [from, ...m.path], captured: [victim, ...m.captured] })
      else out.push({ path: [from, land], captured: [victim] })
      if (!king) break
      lr += dr
      lc += dc
    }
  }
  return out
}

export function damMoves(b: Dam, side: 'w' | 'b'): DamMove[] {
  const caps: DamMove[] = []
  for (let i = 0; i < 64; i++) if (ownerOf(b[i]) === side) caps.push(...capturesFrom(b, i, side, b[i] === b[i].toUpperCase(), []))
  if (caps.length) return caps
  const out: DamMove[] = []
  for (let i = 0; i < 64; i++) {
    if (ownerOf(b[i]) !== side) continue
    const king = b[i] === b[i].toUpperCase()
    const r0 = i >> 3
    const c0 = i & 7
    for (const [dr, dc] of DIRS) {
      if (!king && dr !== (side === 'w' ? -1 : 1)) continue
      let r = r0 + dr
      let c = c0 + dc
      while (r >= 0 && r < 8 && c >= 0 && c < 8 && !b[r * 8 + c]) {
        out.push({ path: [i, r * 8 + c], captured: [] })
        if (!king) break
        r += dr
        c += dc
      }
    }
  }
  return out
}

export function damApply(b: Dam, m: DamMove): Dam {
  const n = b.slice()
  const from = m.path[0]
  const to = m.path[m.path.length - 1]
  let p = n[from]
  n[from] = ''
  for (const v of m.captured) n[v] = ''
  if (p === 'w' && to >> 3 === 0) p = 'W'
  if (p === 'b' && to >> 3 === 7) p = 'B'
  n[to] = p
  return n
}

function damScore(b: Dam) {
  let s = 0
  for (let i = 0; i < 64; i++) {
    const p = b[i]
    if (!p) continue
    const king = p === p.toUpperCase()
    const r = i >> 3
    const v = king ? 300 : 100 + (p === 'w' ? 7 - r : r) * 4
    s += ownerOf(p) === 'w' ? v : -v
  }
  return s
}

function damSearch(b: Dam, side: 'w' | 'b', depth: number, alpha: number, beta: number): number {
  const moves = damMoves(b, side)
  if (!moves.length) return side === 'w' ? -10000 - depth : 10000 + depth
  if (depth === 0) return damScore(b)
  let best = side === 'w' ? -Infinity : Infinity
  for (const m of moves) {
    const s = damSearch(damApply(b, m), side === 'w' ? 'b' : 'w', depth - 1, alpha, beta)
    if (side === 'w') { best = Math.max(best, s); alpha = Math.max(alpha, best) }
    else { best = Math.min(best, s); beta = Math.min(beta, best) }
    if (alpha >= beta) break
  }
  return best
}

export function damComputer(b: Dam, side: 'w' | 'b', level: 1 | 2 | 3): DamMove | null {
  const moves = damMoves(b, side)
  if (!moves.length) return null
  if (level === 1 && Math.random() < 0.5) return moves[Math.floor(Math.random() * moves.length)]
  const depth = level === 3 ? 5 : 2
  let best: DamMove[] = []
  let bs = side === 'w' ? -Infinity : Infinity
  for (const m of moves) {
    const s = damSearch(damApply(b, m), side === 'w' ? 'b' : 'w', depth - 1, -Infinity, Infinity)
    if (s === bs) best.push(m)
    else if (side === 'w' ? s > bs : s < bs) { bs = s; best = [m] }
  }
  return best[Math.floor(Math.random() * best.length)]
}

// ------------------------------------------------------------------ congklak
// Holes 0–6 belong to player 0 (store 7), holes 8–14 to player 1 (store 15).
// Seeds go round 0→15 and skip the other player's store.

export interface CongklakState {
  h: number[] // 16 entries
  turn: 0 | 1
  over: boolean
}
export interface CongklakStep {
  h: number[]
  hand: number
  at: number
  note?: 'again' | 'capture' | 'end'
}

export const congklakStart = (): CongklakState => ({ h: [...Array(7).fill(7), 0, ...Array(7).fill(7), 0], turn: 0, over: false })
export const storeOf = (p: 0 | 1) => (p === 0 ? 7 : 15)
export const holesOf = (p: 0 | 1) => (p === 0 ? [0, 1, 2, 3, 4, 5, 6] : [8, 9, 10, 11, 12, 13, 14])
const ownHole = (p: 0 | 1, i: number) => (p === 0 ? i >= 0 && i <= 6 : i >= 8 && i <= 14)

/** Plays one turn from `hole` and returns every intermediate step for animation, plus the end state. */
export function congklakPlay(s: CongklakState, hole: number): { steps: CongklakStep[]; state: CongklakState } {
  const p = s.turn
  const h = s.h.slice()
  const steps: CongklakStep[] = []
  let hand = h[hole]
  h[hole] = 0
  let at = hole
  let next: 0 | 1 = p === 0 ? 1 : 0
  steps.push({ h: h.slice(), hand, at })
  let guard = 0
  for (;;) {
    if (++guard > 400) break
    // Sow the hand one seed per hole.
    while (hand > 0) {
      at = (at + 1) % 16
      if (at === storeOf(p === 0 ? 1 : 0)) at = (at + 1) % 16
      h[at]++
      hand--
      steps.push({ h: h.slice(), hand, at })
    }
    if (at === storeOf(p)) {
      steps[steps.length - 1].note = 'again'
      next = p
      break
    }
    if (h[at] > 1) {
      // Landed on a filled hole: lift everything there and carry on.
      hand = h[at]
      h[at] = 0
      steps.push({ h: h.slice(), hand, at })
      continue
    }
    // Landed in an empty hole.
    if (ownHole(p, at)) {
      const opp = 14 - at
      if (h[opp] > 0) {
        h[storeOf(p)] += h[opp] + 1
        h[opp] = 0
        h[at] = 0
        steps.push({ h: h.slice(), hand: 0, at, note: 'capture' })
        break
      }
    }
    steps[steps.length - 1].note = 'end'
    break
  }
  // Game over when the player to move has nothing left; leftovers go to their owners.
  let over = false
  const side = (q: 0 | 1) => holesOf(q).reduce((a, i) => a + h[i], 0)
  if (side(next) === 0 || side(next === 0 ? 1 : 0) === 0) {
    if (side(next) === 0) {
      // `next` cannot move: the other side keeps its seeds.
      over = true
    }
  }
  if (over) {
    for (const q of [0, 1] as const) {
      h[storeOf(q)] += side(q)
      for (const i of holesOf(q)) h[i] = 0
    }
    steps.push({ h: h.slice(), hand: 0, at: storeOf(next), note: 'end' })
  }
  return { steps, state: { h, turn: next, over } }
}

export function congklakComputer(s: CongklakState): number {
  const options = holesOf(s.turn).filter((i) => s.h[i] > 0)
  let best = options[0]
  let bestGain = -1
  for (const o of options) {
    const r = congklakPlay(s, o)
    const gain = r.state.h[storeOf(s.turn)] - s.h[storeOf(s.turn)] + (r.state.turn === s.turn ? 3 : 0)
    if (gain > bestGain) { bestGain = gain; best = o }
  }
  return best
}

// ------------------------------------------------------------------ ular tangga

export interface Jump {
  from: number
  to: number
}

/** "16-6, 47-26" → jumps. Squares are 1…size²; a jump may not start on 1 or the last square. */
export function parseJumps(text: string, cells: number): { jumps: Jump[]; error?: string } {
  const jumps: Jump[] = []
  const seen = new Set<number>()
  for (const part of text.split(/[,;\n]+/).map((x) => x.trim()).filter(Boolean)) {
    const m = part.match(/^(\d+)\s*[-→>]+\s*(\d+)$/)
    if (!m) return { jumps: [], error: part }
    const from = +m[1]
    const to = +m[2]
    if (from < 2 || from >= cells || to < 1 || to > cells || from === to || seen.has(from)) return { jumps: [], error: part }
    seen.add(from)
    jumps.push({ from, to })
  }
  // A chain that returns to itself would never stop.
  const map = new Map(jumps.map((j) => [j.from, j.to]))
  for (const j of jumps) {
    let at = j.from
    for (let i = 0; i <= jumps.length; i++) {
      const n = map.get(at)
      if (n === undefined) break
      at = n
      if (i === jumps.length) return { jumps: [], error: `${j.from}-${j.to}` }
    }
  }
  return { jumps }
}

export function randomJumps(cells: number, snakes: number, ladders: number, rand: () => number = Math.random): Jump[] {
  const used = new Set<number>()
  const out: Jump[] = []
  const pick = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1))
  const row = (n: number) => Math.floor((n - 1) / Math.sqrt(cells))
  const make = (up: boolean) => {
    for (let tries = 0; tries < 200; tries++) {
      const a = pick(2, cells - 1)
      const b = pick(2, cells - 1)
      const lo = Math.min(a, b)
      const hi = Math.max(a, b)
      if (row(hi) - row(lo) < 1 || used.has(lo) || used.has(hi)) continue
      used.add(lo)
      used.add(hi)
      out.push(up ? { from: lo, to: hi } : { from: hi, to: lo })
      return
    }
  }
  for (let i = 0; i < ladders; i++) make(true)
  for (let i = 0; i < snakes; i++) make(false)
  return out
}

/** One roll: where the token ends up, bouncing back off the last square, then following a jump. */
export function moveToken(pos: number, roll: number, cells: number, jumps: Jump[]): { stop: number; end: number } {
  let stop = pos + roll
  if (stop > cells) stop = cells - (stop - cells)
  const j = jumps.find((x) => x.from === stop)
  return { stop, end: j ? j.to : stop }
}

/** Centre of square n (1-based) in a size×size boustrophedon board, as fractions of the board. */
export function cellCentre(n: number, size: number): { x: number; y: number } {
  const i = n - 1
  const rowFromBottom = Math.floor(i / size)
  const col = i % size
  const x = rowFromBottom % 2 === 0 ? col : size - 1 - col
  return { x: (x + 0.5) / size, y: (size - 1 - rowFromBottom + 0.5) / size }
}

// ------------------------------------------------------------------ tic-tac-toe

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]

export function tttWinner(b: string[]): { who: string; line: number[] } | null {
  for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { who: b[l[0]], line: l }
  return null
}

function tttScore(b: string[], turn: string, me: string, depth: number): number {
  const w = tttWinner(b)
  if (w) return w.who === me ? 10 - depth : depth - 10
  if (b.every(Boolean)) return 0
  const next = turn === 'X' ? 'O' : 'X'
  const scores: number[] = []
  for (let i = 0; i < 9; i++)
    if (!b[i]) {
      b[i] = turn
      scores.push(tttScore(b, next, me, depth + 1))
      b[i] = ''
    }
  return turn === me ? Math.max(...scores) : Math.min(...scores)
}

/** Best square for `me` ('X' or 'O') to move; `level` 1 plays at random, 2 is unbeatable. */
export function tttComputer(b: string[], me: string, level: 1 | 2): number {
  const free = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0)
  if (level === 1) return free[Math.floor(Math.random() * free.length)]
  let best = free[0]
  let bs = -Infinity
  for (const i of free) {
    b[i] = me
    const s = tttScore(b, me === 'X' ? 'O' : 'X', me, 1)
    b[i] = ''
    if (s > bs) { bs = s; best = i }
  }
  return best
}

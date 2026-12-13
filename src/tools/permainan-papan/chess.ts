// Chess rules in full (castling, en passant, promotion, check/mate/stalemate,
// 50-move and insufficient material) plus a small alpha-beta computer player.
// Board: 64 squares, index = row * 8 + col, row 0 = rank 8 (top, White moves up).

export type Color = 'w' | 'b'
export type Kind = 'P' | 'N' | 'B' | 'R' | 'Q' | 'K'
export type Piece = `${Color}${Kind}` | ''

export interface Move {
  from: number
  to: number
  promo?: Kind
  ep?: boolean
  castle?: boolean
}

export interface Position {
  board: Piece[]
  turn: Color
  /** Castling rights: K Q (white) k q (black). */
  rights: string
  ep: number
  half: number
}

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

export function fromFen(fen: string): Position {
  const [rows, turn, rights, ep, half] = fen.split(' ')
  const board: Piece[] = []
  for (const row of rows.split('/'))
    for (const ch of row) {
      if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) board.push('')
      else board.push(((ch === ch.toUpperCase() ? 'w' : 'b') + ch.toUpperCase()) as Piece)
    }
  return {
    board,
    turn: turn as Color,
    rights: rights === '-' ? '' : rights,
    ep: ep === '-' ? -1 : (8 - +ep[1]) * 8 + (ep.charCodeAt(0) - 97),
    half: +(half ?? 0),
  }
}

const KNIGHT = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]
const KING = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]
const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]]
const ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]]

const other = (c: Color): Color => (c === 'w' ? 'b' : 'w')

/** Is `sq` attacked by any piece of colour `by`? */
export function attacked(board: Piece[], sq: number, by: Color): boolean {
  const r = sq >> 3
  const c = sq & 7
  const at = (rr: number, cc: number) => (rr < 0 || rr > 7 || cc < 0 || cc > 7 ? null : board[rr * 8 + cc])
  const pr = by === 'w' ? r + 1 : r - 1
  for (const dc of [-1, 1]) if (at(pr, c + dc) === `${by}P`) return true
  for (const [dr, dc] of KNIGHT) if (at(r + dr, c + dc) === `${by}N`) return true
  for (const [dr, dc] of KING) if (at(r + dr, c + dc) === `${by}K`) return true
  for (const [dirs, kinds] of [[DIAG, 'BQ'], [ORTH, 'RQ']] as const)
    for (const [dr, dc] of dirs) {
      let rr = r + dr
      let cc = c + dc
      for (;;) {
        const p = at(rr, cc)
        if (p === null) break
        if (p) {
          if (p[0] === by && kinds.includes(p[1])) return true
          break
        }
        rr += dr
        cc += dc
      }
    }
  return false
}

const kingSquare = (board: Piece[], c: Color) => board.indexOf(`${c}K`)
export const inCheck = (p: Position, c: Color = p.turn) => attacked(p.board, kingSquare(p.board, c), other(c))

function pseudo(p: Position): Move[] {
  const { board, turn } = p
  const out: Move[] = []
  const foe = other(turn)
  for (let i = 0; i < 64; i++) {
    const pc = board[i]
    if (!pc || pc[0] !== turn) continue
    const r = i >> 3
    const c = i & 7
    const k = pc[1] as Kind
    const push = (to: number) => {
      const last = (to >> 3) === (turn === 'w' ? 0 : 7)
      if (k === 'P' && last) for (const promo of ['Q', 'R', 'B', 'N'] as Kind[]) out.push({ from: i, to, promo })
      else out.push({ from: i, to })
    }
    if (k === 'P') {
      const d = turn === 'w' ? -1 : 1
      const startRow = turn === 'w' ? 6 : 1
      if (!board[i + d * 8]) {
        push(i + d * 8)
        if (r === startRow && !board[i + d * 16]) out.push({ from: i, to: i + d * 16 })
      }
      for (const dc of [-1, 1]) {
        const cc = c + dc
        if (cc < 0 || cc > 7) continue
        const to = (r + d) * 8 + cc
        if (board[to] && board[to][0] === foe) push(to)
        else if (to === p.ep) out.push({ from: i, to, ep: true })
      }
    } else if (k === 'N' || k === 'K') {
      for (const [dr, dc] of k === 'N' ? KNIGHT : KING) {
        const rr = r + dr
        const cc = c + dc
        if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue
        const t = board[rr * 8 + cc]
        if (!t || t[0] === foe) out.push({ from: i, to: rr * 8 + cc })
      }
      if (k === 'K') {
        const row = turn === 'w' ? 7 : 0
        if (i === row * 8 + 4 && !attacked(board, i, foe)) {
          const [ks, qs] = turn === 'w' ? ['K', 'Q'] : ['k', 'q']
          if (p.rights.includes(ks) && !board[row * 8 + 5] && !board[row * 8 + 6] && board[row * 8 + 7] === `${turn}R` && !attacked(board, row * 8 + 5, foe))
            out.push({ from: i, to: row * 8 + 6, castle: true })
          if (p.rights.includes(qs) && !board[row * 8 + 3] && !board[row * 8 + 2] && !board[row * 8 + 1] && board[row * 8] === `${turn}R` && !attacked(board, row * 8 + 3, foe))
            out.push({ from: i, to: row * 8 + 2, castle: true })
        }
      }
    } else {
      const dirs = k === 'B' ? DIAG : k === 'R' ? ORTH : [...DIAG, ...ORTH]
      for (const [dr, dc] of dirs) {
        let rr = r + dr
        let cc = c + dc
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          const t = board[rr * 8 + cc]
          if (t) {
            if (t[0] === foe) out.push({ from: i, to: rr * 8 + cc })
            break
          }
          out.push({ from: i, to: rr * 8 + cc })
          rr += dr
          cc += dc
        }
      }
    }
  }
  return out
}

export function play(p: Position, m: Move): Position {
  const board = p.board.slice()
  const pc = board[m.from]
  const captured = board[m.to]
  board[m.to] = m.promo ? (`${p.turn}${m.promo}` as Piece) : pc
  board[m.from] = ''
  if (m.ep) board[m.to + (p.turn === 'w' ? 8 : -8)] = ''
  if (m.castle) {
    const row = m.to >> 3
    if ((m.to & 7) === 6) {
      board[row * 8 + 5] = board[row * 8 + 7]
      board[row * 8 + 7] = ''
    } else {
      board[row * 8 + 3] = board[row * 8]
      board[row * 8] = ''
    }
  }
  let rights = p.rights
  const drop = (s: string) => (rights = rights.replace(s, ''))
  if (pc === 'wK') { drop('K'); drop('Q') }
  if (pc === 'bK') { drop('k'); drop('q') }
  for (const sq of [m.from, m.to]) {
    if (sq === 63) drop('K')
    if (sq === 56) drop('Q')
    if (sq === 7) drop('k')
    if (sq === 0) drop('q')
  }
  const double = pc[1] === 'P' && Math.abs(m.to - m.from) === 16
  return {
    board,
    turn: other(p.turn),
    rights,
    ep: double ? (m.from + m.to) / 2 : -1,
    half: pc[1] === 'P' || captured ? 0 : p.half + 1,
  }
}

export function legalMoves(p: Position): Move[] {
  return pseudo(p).filter((m) => !inCheck(play(p, m), p.turn))
}

export type Status = 'play' | 'check' | 'mate' | 'stalemate' | 'draw50' | 'material'

export function insufficient(board: Piece[]): boolean {
  const rest = board.filter((x) => x && x[1] !== 'K')
  if (rest.length === 0) return true
  if (rest.length === 1 && 'BN'.includes(rest[0][1])) return true
  return false
}

export function status(p: Position): Status {
  const moves = legalMoves(p)
  if (!moves.length) return inCheck(p) ? 'mate' : 'stalemate'
  if (insufficient(p.board)) return 'material'
  if (p.half >= 100) return 'draw50'
  return inCheck(p) ? 'check' : 'play'
}

export function perft(p: Position, depth: number): number {
  if (depth === 0) return 1
  let n = 0
  for (const m of legalMoves(p)) n += depth === 1 ? 1 : perft(play(p, m), depth - 1)
  return n
}

// ------------------------------------------------------------------ computer

const VALUE: Record<Kind, number> = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 }

function evaluate(p: Position): number {
  let s = 0
  for (let i = 0; i < 64; i++) {
    const pc = p.board[i]
    if (!pc) continue
    const r = i >> 3
    const c = i & 7
    const centre = 3.5 - Math.max(Math.abs(r - 3.5), Math.abs(c - 3.5)) // 0..3
    let v = VALUE[pc[1] as Kind]
    if (pc[1] === 'P') v += (pc[0] === 'w' ? 6 - r : r - 1) * 6
    else if (pc[1] === 'N' || pc[1] === 'B') v += centre * 8
    else if (pc[1] === 'Q') v += centre * 2
    s += pc[0] === 'w' ? v : -v
  }
  return s
}

function search(p: Position, depth: number, alpha: number, beta: number): number {
  const moves = legalMoves(p)
  if (!moves.length) return inCheck(p) ? (p.turn === 'w' ? -100000 - depth : 100000 + depth) : 0
  if (depth === 0) return evaluate(p)
  // Captures first so the cut-offs come early.
  moves.sort((a, b) => (p.board[b.to] ? 1 : 0) - (p.board[a.to] ? 1 : 0))
  if (p.turn === 'w') {
    let best = -Infinity
    for (const m of moves) {
      best = Math.max(best, search(play(p, m), depth - 1, alpha, beta))
      alpha = Math.max(alpha, best)
      if (alpha >= beta) break
    }
    return best
  }
  let best = Infinity
  for (const m of moves) {
    best = Math.min(best, search(play(p, m), depth - 1, alpha, beta))
    beta = Math.min(beta, best)
    if (alpha >= beta) break
  }
  return best
}

/** `level` 1 picks a random move now and then, 2 looks two plies ahead, 3 looks three. */
export function bestMove(p: Position, level: 1 | 2 | 3): Move | null {
  const moves = legalMoves(p)
  if (!moves.length) return null
  if (level === 1 && Math.random() < 0.4) return moves[Math.floor(Math.random() * moves.length)]
  const depth = level === 3 ? 2 : 1
  let best: Move[] = []
  let bestScore = p.turn === 'w' ? -Infinity : Infinity
  for (const m of moves) {
    const s = search(play(p, m), depth, -Infinity, Infinity)
    if (s === bestScore) best.push(m)
    else if (p.turn === 'w' ? s > bestScore : s < bestScore) {
      bestScore = s
      best = [m]
    }
  }
  return best[Math.floor(Math.random() * best.length)]
}

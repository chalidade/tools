export type Suit = 'S' | 'H' | 'D' | 'C' | 'J'
export interface Card {
  rank: string // A,2..10,J,Q,K or 'JOKER'
  suit: Suit
}
export const SUITS: Suit[] = ['S', 'H', 'D', 'C']
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
export const SUIT_CHAR: Record<Suit, string> = { S: '♠', H: '♥', D: '♦', C: '♣', J: '★' }
export const isRed = (c: Card) => c.suit === 'H' || c.suit === 'D'

export function makeDeck(jokers: boolean): Card[] {
  const d: Card[] = []
  for (const suit of SUITS) for (const rank of RANKS) d.push({ rank, suit })
  if (jokers) d.push({ rank: 'JOKER', suit: 'J' }, { rank: 'JOKER', suit: 'J' })
  return d
}

/** Fisher–Yates; `r(n)` gives an integer in [0, n). */
export function shuffle<T>(a: readonly T[], r: (n: number) => number): T[] {
  const out = a.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = r(i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Deal `each` cards to `players` in turn; null `each` = deal everything evenly. */
export function deal(deck: Card[], players: number, each: number | null) {
  const per = each ?? Math.floor(deck.length / players)
  const need = per * players
  if (need > deck.length) return null
  const hands: Card[][] = Array.from({ length: players }, () => [])
  for (let i = 0; i < need; i++) hands[i % players].push(deck[i])
  return { hands, rest: deck.slice(need) }
}

const ORDER: Record<string, number> = { A: 14, K: 13, Q: 12, J: 11, JOKER: 15 }
export const rankValue = (c: Card) => ORDER[c.rank] ?? Number(c.rank)
export const sortHand = (h: Card[]) =>
  h.slice().sort((a, b) => SUITS.indexOf(a.suit) - SUITS.indexOf(b.suit) || rankValue(b) - rankValue(a))

/** Final angle (degrees, clockwise from the top) of a spun bottle. */
export const spinAngle = (turns: number, r: (n: number) => number) => turns * 360 + r(360)
/** Which of `n` players, seated evenly from the top clockwise, the bottle points to. */
export const pointedAt = (angle: number, n: number) => Math.round((((angle % 360) + 360) % 360) / (360 / n)) % n

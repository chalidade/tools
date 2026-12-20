import { SUITS, makeDeck, shuffle, type Card, type Suit } from '../kartu-remi/deck'

export interface TCard {
  c: Card
  up: boolean
}
export interface Solitaire {
  stock: Card[]
  waste: Card[]
  found: Card[][] // one pile per suit, in SUITS order
  tab: TCard[][]
}
export type Spot =
  | { k: 'waste' }
  | { k: 'tab'; col: number; idx: number }
  | { k: 'found'; i: number }

export const num = (c: Card) => (c.rank === 'A' ? 1 : c.rank === 'J' ? 11 : c.rank === 'Q' ? 12 : c.rank === 'K' ? 13 : Number(c.rank))
const red = (s: Suit) => s === 'H' || s === 'D'

export function newGame(r: (n: number) => number): Solitaire {
  const deck = shuffle(makeDeck(false), r)
  const tab: TCard[][] = []
  let p = 0
  for (let col = 0; col < 7; col++) {
    const pile: TCard[] = []
    for (let i = 0; i <= col; i++) pile.push({ c: deck[p++], up: i === col })
    tab.push(pile)
  }
  return { stock: deck.slice(p), waste: [], found: [[], [], [], []], tab }
}

const clone = (s: Solitaire): Solitaire => ({ stock: s.stock.slice(), waste: s.waste.slice(), found: s.found.map((f) => f.slice()), tab: s.tab.map((t) => t.map((x) => ({ ...x }))) })

export function draw(s: Solitaire): Solitaire {
  const n = clone(s)
  if (n.stock.length) n.waste.push(n.stock.shift()!)
  else if (n.waste.length) {
    n.stock = n.waste
    n.waste = []
  }
  return n
}

export function canOnTab(card: Card, pile: TCard[]): boolean {
  if (!pile.length) return num(card) === 13
  const top = pile[pile.length - 1]
  return top.up && red(top.c.suit) !== red(card.suit) && num(top.c) === num(card) + 1
}
export function canOnFound(card: Card, pile: Card[]): boolean {
  if (card.suit !== SUITS[0] && !SUITS.includes(card.suit)) return false
  if (!pile.length) return num(card) === 1
  const top = pile[pile.length - 1]
  return top.suit === card.suit && num(card) === num(top) + 1
}

/** The cards that would move from a spot (null if not movable). */
export function lifted(s: Solitaire, from: Spot): Card[] | null {
  if (from.k === 'waste') return s.waste.length ? [s.waste[s.waste.length - 1]] : null
  if (from.k === 'found') {
    const f = s.found[from.i]
    return f.length ? [f[f.length - 1]] : null
  }
  const pile = s.tab[from.col]
  const run = pile.slice(from.idx)
  if (!run.length || !run[0].up) return null
  return run.map((x) => x.c)
}

/** Try a move; returns the new state or null if illegal. */
export function move(s: Solitaire, from: Spot, to: Spot): Solitaire | null {
  const cards = lifted(s, from)
  if (!cards) return null
  if (to.k === 'waste') return null
  if (to.k === 'found') {
    if (cards.length !== 1 || from.k === 'found') return null
    const i = SUITS.indexOf(cards[0].suit)
    if (!canOnFound(cards[0], s.found[i])) return null
    const n = clone(s)
    take(n, from, 1)
    n.found[i].push(cards[0])
    return n
  }
  if (from.k === 'tab' && from.col === to.col) return null
  if (!canOnTab(cards[0], s.tab[to.col])) return null
  const n = clone(s)
  take(n, from, cards.length)
  for (const c of cards) n.tab[to.col].push({ c, up: true })
  return n
}

function take(n: Solitaire, from: Spot, count: number) {
  if (from.k === 'waste') n.waste.pop()
  else if (from.k === 'found') n.found[from.i].pop()
  else {
    n.tab[from.col].splice(from.idx, count)
    const pile = n.tab[from.col]
    if (pile.length) pile[pile.length - 1].up = true
  }
}

/** Send a card to its foundation if it can go (double tap). */
export const autoFound = (s: Solitaire, from: Spot) => move(s, from, { k: 'found', i: 0 })
export const won = (s: Solitaire) => s.found.every((f) => f.length === 13)

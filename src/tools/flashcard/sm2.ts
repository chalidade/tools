// A simple SM-2 spaced-repetition scheduler. Days are whole calendar days
// (local), so "due today" does not depend on the hour.

export interface Card {
  id: string
  q: string
  a: string
  /** Ease factor, never below 1.3. */
  ease: number
  /** Current interval in days (0 = new / relearning). */
  interval: number
  reps: number
  lapses: number
  /** Day number (see `dayNo`) the card is next due. */
  due: number
}

export type Grade = 0 | 1 | 2 | 3 // again, hard, good, easy

export const dayNo = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000)

export const newCard = (id: string, q: string, a: string, today = dayNo()): Card => ({ id, q, a, ease: 2.5, interval: 0, reps: 0, lapses: 0, due: today })

export function review(c: Card, grade: Grade, today = dayNo()): Card {
  if (grade === 0) return { ...c, ease: Math.max(1.3, c.ease - 0.2), interval: 0, reps: 0, lapses: c.lapses + 1, due: today }
  let ease = c.ease
  let interval: number
  if (c.reps === 0) interval = grade === 1 ? 1 : grade === 2 ? 1 : 3
  else if (c.reps === 1) interval = grade === 1 ? 3 : grade === 2 ? 6 : 8
  else interval = Math.max(c.interval + 1, Math.round(c.interval * (grade === 1 ? 1.2 : grade === 2 ? ease : ease * 1.3)))
  if (grade === 1) ease = Math.max(1.3, ease - 0.15)
  if (grade === 3) ease += 0.15
  return { ...c, ease, interval, reps: c.reps + 1, due: today + interval }
}

export const isDue = (c: Card, today = dayNo()) => c.due <= today

/** The label under each answer button: when the card would come back. */
export function nextIn(c: Card, grade: Grade, today = dayNo()) {
  return review(c, grade, today).due - today
}

/** Streak: consecutive days up to today (or yesterday) with at least one review. */
export function streak(days: number[], today = dayNo()) {
  const set = new Set(days)
  let d = set.has(today) ? today : today - 1
  let n = 0
  while (set.has(d)) {
    n++
    d--
  }
  return n
}

/** Up to three wrong answers from other cards for a multiple-choice question. */
export function choices(cards: Card[], target: Card, pick: (n: number) => number, reverse: boolean): string[] {
  const text = (c: Card) => (reverse ? c.q : c.a)
  const right = text(target)
  const pool = [...new Set(cards.filter((c) => c.id !== target.id).map(text))].filter((x) => x !== right)
  const wrong: string[] = []
  while (wrong.length < 3 && pool.length) wrong.push(pool.splice(pick(pool.length), 1)[0])
  const out = [...wrong]
  out.splice(pick(out.length + 1), 0, right)
  return out
}

/** Cards from CSV rows: first two columns are question and answer; a header row named like one is skipped. */
export function cardsFromRows(rows: string[][]): { q: string; a: string }[] {
  const out = rows.map((r) => ({ q: (r[0] ?? '').trim(), a: (r[1] ?? '').trim() })).filter((r) => r.q && r.a)
  if (out.length && /^(q|tanya|pertanyaan|question|depan|front)$/i.test(out[0].q) && /^(a|jawab|jawaban|answer|belakang|back)$/i.test(out[0].a)) out.shift()
  return out
}

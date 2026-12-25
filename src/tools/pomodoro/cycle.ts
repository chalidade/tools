// The Pomodoro cycle: which phase comes next and how long it lasts. Pure, no DOM.

export type Phase = 'focus' | 'short' | 'long'

export interface Lengths {
  /** Minutes. */
  focus: number
  short: number
  long: number
  /** Focus sessions before a long break. */
  every: number
}

export const DEFAULT_LENGTHS: Lengths = { focus: 25, short: 5, long: 15, every: 4 }

/** Length of a phase in milliseconds. */
export const lengthOf = (p: Phase, s: Lengths) => (p === 'focus' ? s.focus : p === 'short' ? s.short : s.long) * 60_000

/** The phase after `phase` ends; `done` counts the focus sessions finished in this cycle. */
export function nextPhase(phase: Phase, done: number, every: number): { phase: Phase; done: number } {
  if (phase === 'focus') return { phase: (done + 1) % every === 0 ? 'long' : 'short', done: done + 1 }
  return { phase: 'focus', done: phase === 'long' ? 0 : done }
}

// Scoreboard state as plain data: teams, the clock setting and the round.
// The component (PapanSkor.tsx) and the package's headless API share it.

export const TEAM_COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#14b8a6']
export const MAX_TEAMS = 6

export interface Team {
  name: string
  color: string
  score: number
  sets: number
}
export interface Board {
  teams: Team[]
  /** Timer length in seconds; 0 = stopwatch. */
  limit: number
  /** Seconds on the clock when last stopped. */
  elapsed: number
  round: number
}

/** A team named `<label> A`, `<label> B`, … by its position. */
export const newTeam = (index: number, label = 'Team'): Team => ({
  name: `${label} ${String.fromCharCode(65 + index)}`,
  color: TEAM_COLORS[index % TEAM_COLORS.length],
  score: 0,
  sets: 0,
})

/** Two teams at 0, stopwatch, round 1. */
export const freshBoard = (label = 'Team'): Board => ({ teams: [newTeam(0, label), newTeam(1, label)], limit: 0, elapsed: 0, round: 1 })

/** A saved board merged over a fresh one, or the fresh one when it is not a board. */
export function restoreBoard(saved: unknown, label = 'Team'): Board {
  const s = saved as Partial<Board> | null
  if (s && typeof s === 'object' && Array.isArray(s.teams) && s.teams.length) return { ...freshBoard(label), ...s }
  return freshBoard(label)
}

/** Adds `delta` points to team `i`; a score never goes below 0. */
export const addPoints = (teams: Team[], i: number, delta: number): Team[] => teams.map((x, j) => (j === i ? { ...x, score: Math.max(0, x.score + delta) } : x))

/** Team `i` wins the set: it gets a set, every score goes back to 0. */
export const winSet = (teams: Team[], i: number): Team[] => teams.map((x, j) => ({ ...x, score: 0, sets: j === i ? x.sets + 1 : x.sets }))

/** Same teams, scores and sets back to 0. */
export const resetScores = (teams: Team[]): Team[] => teams.map((x) => ({ ...x, score: 0, sets: 0 }))

/** Indexes of the teams with the highest score (none while everyone is at 0). */
export function leaders(teams: Team[]): number[] {
  const top = Math.max(0, ...teams.map((x) => x.score))
  return top > 0 ? teams.flatMap((x, i) => (x.score === top ? [i] : [])) : []
}

/** What the clock shows: time left on a countdown, else time elapsed. */
export const shownSeconds = (limit: number, elapsed: number) => (limit > 0 ? Math.max(0, limit - elapsed) : elapsed)

/** `mm:ss`. */
export const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`

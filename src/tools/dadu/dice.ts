import { randomInt } from '../undian/draw'

export const SIDES = [4, 6, 8, 10, 12, 20] as const
export type Rps = 'rock' | 'paper' | 'scissors'
export const RPS: Rps[] = ['rock', 'paper', 'scissors']

export const roll = (sides: number, count: number) => Array.from({ length: count }, () => randomInt(sides) + 1)

/** 1 = player wins, -1 = computer wins, 0 = tie. */
export function rpsResult(a: Rps, b: Rps): -1 | 0 | 1 {
  if (a === b) return 0
  return (a === 'rock' && b === 'scissors') || (a === 'paper' && b === 'rock') || (a === 'scissors' && b === 'paper') ? 1 : -1
}

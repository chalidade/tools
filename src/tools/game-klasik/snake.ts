export type Dir = 'U' | 'D' | 'L' | 'R'
export interface Snake {
  w: number
  h: number
  body: [number, number][] // head first
  dir: Dir
  food: [number, number]
  score: number
  dead: boolean
}
const D: Record<Dir, [number, number]> = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }
const OPP: Record<Dir, Dir> = { U: 'D', D: 'U', L: 'R', R: 'L' }

function spawnFood(w: number, h: number, body: [number, number][], r: (n: number) => number): [number, number] {
  const taken = new Set(body.map(([x, y]) => y * w + x))
  const free: number[] = []
  for (let i = 0; i < w * h; i++) if (!taken.has(i)) free.push(i)
  const k = free[r(free.length)] ?? 0
  return [k % w, Math.floor(k / w)]
}

export function newSnake(w: number, h: number, r: (n: number) => number): Snake {
  const body: [number, number][] = [[Math.floor(w / 2), Math.floor(h / 2)], [Math.floor(w / 2) - 1, Math.floor(h / 2)], [Math.floor(w / 2) - 2, Math.floor(h / 2)]]
  return { w, h, body, dir: 'R', food: spawnFood(w, h, body, r), score: 0, dead: false }
}

/** One tick; walls and the snake's own body are fatal. */
export function step(s: Snake, dir: Dir, r: (n: number) => number): Snake {
  if (s.dead) return s
  const d = OPP[dir] === s.dir ? s.dir : dir
  const [hx, hy] = s.body[0]
  const nx = hx + D[d][0]
  const ny = hy + D[d][1]
  const eat = nx === s.food[0] && ny === s.food[1]
  const body = [[nx, ny] as [number, number], ...s.body]
  if (!eat) body.pop()
  const hit = nx < 0 || ny < 0 || nx >= s.w || ny >= s.h || body.slice(1).some(([x, y]) => x === nx && y === ny)
  if (hit) return { ...s, dir: d, dead: true }
  return { ...s, dir: d, body, score: s.score + (eat ? 1 : 0), food: eat ? spawnFood(s.w, s.h, body, r) : s.food }
}

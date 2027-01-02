import { FLAGS, GROUPS, HEROES, PROVINCES, SONGS, type Group } from './data'

export type Kind = 'capital' | 'group' | 'flag' | 'hero' | 'song'

export interface Q {
  kind: Kind
  /** What is asked: [id, en]. */
  prompt: [string, string]
  /** For flag questions, the index into FLAGS. */
  flag?: number
  options: string[]
  answer: string
  /** Shown after answering. */
  note?: [string, string]
}

function shuffle<T>(a: T[], rnd: () => number): T[] {
  const x = a.slice()
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[x[i], x[j]] = [x[j], x[i]]
  }
  return x
}

/** `n` unique wrong options from `pool` plus the answer, shuffled. */
export function withOptions(answer: string, pool: string[], rnd: () => number, n = 3): string[] {
  const others = shuffle(Array.from(new Set(pool.filter((p) => p !== answer))), rnd).slice(0, n)
  return shuffle([answer, ...others], rnd)
}

export function makeQ(kind: Kind, lang: 'id' | 'en', rnd: () => number = Math.random): Q {
  const li = lang === 'en' ? 1 : 0
  const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)]
  switch (kind) {
    case 'capital': {
      const p = pick(PROVINCES)
      return { kind, prompt: [`Apa ibu kota provinsi ${p.name}?`, `What is the capital of ${p.name} province?`], options: withOptions(p.capital, PROVINCES.map((x) => x.capital), rnd), answer: p.capital }
    }
    case 'group': {
      const p = pick(PROVINCES)
      const names = (Object.keys(GROUPS) as Group[]).map((g) => GROUPS[g][li])
      const ans = GROUPS[p.group][li]
      return { kind, prompt: [`Provinsi ${p.name} ada di pulau/kepulauan mana?`, `Which island group is ${p.name} in?`], options: withOptions(ans, names, rnd, 3), answer: ans }
    }
    case 'flag': {
      const i = Math.floor(rnd() * FLAGS.length)
      const ans = FLAGS[i].name[li]
      return { kind, prompt: ['Bendera negara apa ini?', 'Whose flag is this?'], flag: i, options: withOptions(ans, FLAGS.map((f) => f.name[li]), rnd), answer: ans }
    }
    case 'hero': {
      const h = pick(HEROES)
      return { kind, prompt: [`Siapa: ${h.id}?`, `Who: ${h.en}?`], options: withOptions(h.name, HEROES.map((x) => x.name), rnd), answer: h.name }
    }
    default: {
      const s = pick(SONGS)
      return { kind, prompt: [`Lagu daerah "${s.title}" berasal dari…`, `The folk song "${s.title}" comes from…`], options: withOptions(s.origin, SONGS.map((x) => x.origin), rnd), answer: s.origin }
    }
  }
}

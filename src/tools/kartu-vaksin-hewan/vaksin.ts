// Core vaccination plans for kittens and puppies, after the WSAVA
// vaccination guidelines (2024): core vaccine from 6–8 weeks every 3–4
// weeks until 16 weeks or later, a booster at 26–52 weeks, then boosters
// at intervals; rabies once from 12 weeks and yearly (Indonesian rabies
// control). Deworming every 2 weeks to 12 weeks old, then every 3 months.
// Real schedules depend on the vet and the vaccine brand.

import { tr } from '@/lib/i18n'

export type Species = 'cat' | 'dog'

export interface Pet {
  id: string
  name: string
  species: Species
  birth: string
  owner: string
}

export interface Dose {
  key: string
  label: string
  /** Planned date (yyyy-mm-dd). */
  due: string
  /** Given date, if recorded. */
  given?: string
  kind: 'core' | 'rabies' | 'lepto' | 'worm'
}

const addDays = (iso: string, days: number) => {
  const d = new Date(`${iso}T12:00:00`)
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

interface Step {
  key: string
  label: () => string
  weeks: number
  kind: Dose['kind']
  /** Yearly repeat of this step after it (key prefix). */
  yearly?: string
}

const CAT: Step[] = [
  { key: 'c1', label: () => tr('Tricat (FVRCP) ke-1', 'FVRCP #1'), weeks: 8, kind: 'core' },
  { key: 'c2', label: () => tr('Tricat (FVRCP) ke-2', 'FVRCP #2'), weeks: 12, kind: 'core' },
  { key: 'r1', label: () => tr('Rabies', 'Rabies'), weeks: 12, kind: 'rabies', yearly: 'ry' },
  { key: 'c3', label: () => tr('Tricat (FVRCP) ke-3', 'FVRCP #3'), weeks: 16, kind: 'core' },
  { key: 'cb', label: () => tr('Booster Tricat', 'FVRCP booster'), weeks: 52, kind: 'core', yearly: 'cy' },
]
const DOG: Step[] = [
  { key: 'd1', label: () => tr('DHPP ke-1', 'DHPP #1'), weeks: 8, kind: 'core' },
  { key: 'd2', label: () => tr('DHPP ke-2', 'DHPP #2'), weeks: 12, kind: 'core' },
  { key: 'l1', label: () => tr('Leptospirosis ke-1', 'Leptospirosis #1'), weeks: 12, kind: 'lepto' },
  { key: 'r1', label: () => tr('Rabies', 'Rabies'), weeks: 12, kind: 'rabies', yearly: 'ry' },
  { key: 'd3', label: () => tr('DHPP ke-3', 'DHPP #3'), weeks: 16, kind: 'core' },
  { key: 'l2', label: () => tr('Leptospirosis ke-2', 'Leptospirosis #2'), weeks: 16, kind: 'lepto', yearly: 'ly' },
  { key: 'db', label: () => tr('Booster DHPP', 'DHPP booster'), weeks: 52, kind: 'core', yearly: 'dy' },
]
const WORM: Step[] = [2, 4, 6, 8, 10, 12].map((w, i) => ({ key: `w${i}`, label: () => tr(`Obat cacing (${w} mgg)`, `Deworming (${w} wk)`), weeks: w, kind: 'worm' as const }))

const yearlyLabel = (k: string) =>
  ({ ry: tr('Rabies tahunan', 'Yearly rabies'), cy: tr('Tricat tahunan', 'Yearly FVRCP'), dy: tr('DHPP tahunan', 'Yearly DHPP'), ly: tr('Lepto tahunan', 'Yearly lepto') })[k] ?? k

/** The pet's plan, recorded dates applied; later doses follow the given date. */
export function plan(pet: Pet, given: Record<string, string>, opts: { worm: boolean; years: number }): Dose[] {
  const steps = [...(pet.species === 'cat' ? CAT : DOG), ...(opts.worm ? WORM : [])]
  const out: Dose[] = []
  for (const s of steps) {
    out.push({ key: s.key, label: s.label(), due: addDays(pet.birth, s.weeks * 7), given: given[s.key], kind: s.kind })
    if (!s.yearly) continue
    let prev = given[s.key] ?? addDays(pet.birth, s.weeks * 7)
    for (let y = 1; y <= opts.years; y++) {
      const key = `${s.yearly}${y}`
      const due = addDays(prev, 365)
      out.push({ key, label: `${yearlyLabel(s.yearly)} ${y}`, due, given: given[key], kind: s.kind })
      prev = given[key] ?? due
    }
  }
  if (opts.worm) {
    // Every 3 months from 6 months to 2 years.
    for (let i = 0; i < 7; i++) {
      const key = `wq${i}`
      out.push({ key, label: tr(`Obat cacing (${6 + i * 3} bln)`, `Deworming (${6 + i * 3} mo)`), due: addDays(pet.birth, Math.round((6 + i * 3) * 30.44)), given: given[key], kind: 'worm' })
    }
  }
  return out.sort((a, b) => a.due.localeCompare(b.due))
}

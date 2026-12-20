// Fertiliser arithmetic: a dose per hectare scaled to the field, and a
// recipe that meets N–P₂O₅–K₂O targets with a compound NPK first, then
// urea, SP-36 and KCl for what is left.

export interface Fert {
  id: string
  name: string
  n: number
  p: number
  k: number
}

export const FERTS: Fert[] = [
  { id: 'urea', name: 'Urea', n: 46, p: 0, k: 0 },
  { id: 'za', name: 'ZA', n: 21, p: 0, k: 0 },
  { id: 'sp36', name: 'SP-36', n: 0, p: 36, k: 0 },
  { id: 'tsp', name: 'TSP', n: 0, p: 46, k: 0 },
  { id: 'kcl', name: 'KCl', n: 0, p: 0, k: 60 },
  { id: 'phonska', name: 'NPK 15-15-15 (Phonska)', n: 15, p: 15, k: 15 },
  { id: 'npk16', name: 'NPK 16-16-16', n: 16, p: 16, k: 16 },
  { id: 'npk1569', name: 'NPK 15-10-12', n: 15, p: 10, k: 12 },
]

export const fert = (id: string) => FERTS.find((f) => f.id === id) ?? FERTS[0]

export interface Recipe {
  npk: number
  urea: number
  sp36: number
  kcl: number
  got: { n: number; p: number; k: number }
}

/** kg/ha of each fertiliser to reach the targets (kg/ha of N, P₂O₅, K₂O). */
export function recipe(target: { n: number; p: number; k: number }, npkId: string | null): Recipe {
  const c = npkId ? fert(npkId) : null
  let npk = 0
  if (c) {
    const caps = [c.p ? target.p / (c.p / 100) : Infinity, c.k ? target.k / (c.k / 100) : Infinity, c.n ? target.n / (c.n / 100) : Infinity]
    npk = Math.max(0, Math.min(...caps))
    if (!Number.isFinite(npk)) npk = 0
  }
  const fromNpk = { n: c ? (npk * c.n) / 100 : 0, p: c ? (npk * c.p) / 100 : 0, k: c ? (npk * c.k) / 100 : 0 }
  const urea = Math.max(0, target.n - fromNpk.n) / 0.46
  const sp36 = Math.max(0, target.p - fromNpk.p) / 0.36
  const kcl = Math.max(0, target.k - fromNpk.k) / 0.6
  return { npk, urea, sp36, kcl, got: { n: fromNpk.n + urea * 0.46, p: fromNpk.p + sp36 * 0.36, k: fromNpk.k + kcl * 0.6 } }
}

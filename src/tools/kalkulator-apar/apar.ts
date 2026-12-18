// Fire extinguisher count. Two rules, the larger wins:
// - Permenakertrans PER.04/MEN/1980 pasal 4: no more than 15 m between
//   extinguishers (so each covers about a 15 × 15 m square).
// - NFPA 10 table 6.2.1.1 (class A): maximum floor area per extinguisher of
//   the minimum rating — light 279 m² (2-A), ordinary 139 m² (2-A),
//   extra 93 m² (4-A); travel distance at most 22.9 m (75 ft).

export type Hazard = 'light' | 'ordinary' | 'extra'

export const NFPA_AREA: Record<Hazard, number> = { light: 279, ordinary: 139, extra: 93 }
export const NFPA_RATING: Record<Hazard, string> = { light: '2-A', ordinary: '2-A', extra: '4-A' }
export const SPACING_M = 15

export function count(areaM2: number, hazard: Hazard, floors: number) {
  if (!(areaM2 > 0) || !(floors >= 1)) return null
  const byNfpa = Math.ceil(areaM2 / NFPA_AREA[hazard] - 1e-9)
  const bySpacing = Math.ceil(areaM2 / (SPACING_M * SPACING_M) - 1e-9)
  const perFloor = Math.max(1, byNfpa, bySpacing)
  return { byNfpa, bySpacing, perFloor, total: perFloor * floors }
}

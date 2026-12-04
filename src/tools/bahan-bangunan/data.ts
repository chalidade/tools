// Material coefficients per m², from the Indonesian unit-price analysis
// (AHSP, Permen PUPR 8/2023, based on SNI 6897/2008 & SNI 2837/2008), and
// manufacturers' typical coverage. All are starting points for a first
// shopping list; the page lets the user change the reserve percentage.

export const DATA_AS_OF = '2026-12-01'

/** Half-brick wall, 1 PC : 4 sand mortar, per m². */
export const BRICK = { pcs: 70, cementKg: 11.5, sandM3: 0.043 }

/** AAC block (hebel) 60×20 cm, 10 cm thick, per m²: 8.33 blocks; thin-bed mortar ±3.5 kg (25 kg/±7 m² by makers). */
export const AAC = { pcs: 8.33, mortarKg: 3.5 }

/** Plaster 1 PC : 4 sand, 15 mm, per m². */
export const PLASTER = { cementKg: 6.24, sandM3: 0.024 }

/** Skim coat (acian), per m². */
export const SKIM = { cementKg: 3.25 }

/** Wall paint: ±10 m² per litre per coat for interior emulsion on smooth plaster (maker data 9–12 m²/L). */
export const PAINT_M2_PER_L = 10

/** Floor tile: setting 1 PC : 4 sand ≈ 10 kg cement and 0.045 m³ sand per m² (AHSP, ceramic 40×40). */
export const TILE_BED = { cementKg: 10, sandM3: 0.045 }

export const DEFAULT_RESERVE = 10

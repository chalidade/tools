// Every price and rate the fuel & vehicle tax calculator uses, with sources,
// so a price change is a one-file edit. All of it can be overridden on the page.

/** Date the fuel prices below were checked. */
export const FUEL_AS_OF = '2026-12-01'

/**
 * Pertamina prices per litre in Jabodetabek from 1 December 2026 (unchanged
 * since 2 September 2026). Source: Katadata & VIVA, 1 Dec 2026, quoting
 * Pertamina Patra Niaga. Other regions differ slightly.
 */
export const FUELS: { id: string; name: string; price: number }[] = [
  { id: 'pertalite', name: 'Pertalite', price: 10_000 },
  { id: 'pertamax', name: 'Pertamax', price: 15_950 },
  { id: 'pertamax-green', name: 'Pertamax Green', price: 19_150 },
  { id: 'pertamax-turbo', name: 'Pertamax Turbo', price: 19_600 },
  { id: 'biosolar', name: 'Biosolar', price: 6_800 },
  { id: 'dexlite', name: 'Dexlite', price: 23_700 },
  { id: 'dex', name: 'Pertamina Dex', price: 25_200 },
]

export const TAX_AS_OF = '2026-12-01'

export type VehicleKind = 'motor' | 'mobil'

/**
 * PKB rate by ownership order (1st, 2nd, ... 5th or more), in percent of the
 * tax base (NJKB × bobot).
 * - DKI Jakarta: Perda DKI 1/2024, 2% to 6% progressive; no opsen (no kab/kota).
 * - Other provinces: UU 1/2022 (HKPD) caps the 1st ownership at 1.2% and the
 *   progressive rate at 6%, and adds opsen PKB of 66% for the kab/kota. Each
 *   province sets its own numbers, so the "Provinsi lain" preset is the cap.
 */
export const PRESETS: { id: string; name: string; rates: number[]; opsen: number }[] = [
  { id: 'dki', name: 'DKI Jakarta', rates: [2, 3, 4, 5, 6], opsen: 0 },
  { id: 'hkpd', name: 'Provinsi lain (batas UU HKPD)', rates: [1.2, 2, 3, 4, 6], opsen: 66 },
]

/** Bobot (weight) for the tax base, Permendagri on NJKB: motor 1.0, passenger car 1.05. */
export const BOBOT: Record<VehicleKind, number> = { motor: 1, mobil: 1.05 }

/**
 * SWDKLLJ (Jasa Raharja) per year: motor above 50 cc up to 250 cc Rp35.000,
 * sedan/minibus/jeep Rp143.000 (PMK 15 & 16/2017). Plus Rp3.000 card fee is
 * sometimes charged; left out.
 */
export const SWDKLLJ: Record<VehicleKind, number> = { motor: 35_000, mobil: 143_000 }

/** PNBP Polri (PP 76/2020): new STNK and new plates, paid at the 5-yearly renewal. */
export const STNK_NEW: Record<VehicleKind, number> = { motor: 100_000, mobil: 200_000 }
export const TNKB_NEW: Record<VehicleKind, number> = { motor: 60_000, mobil: 100_000 }

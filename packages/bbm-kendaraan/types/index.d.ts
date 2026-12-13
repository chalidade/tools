// Public types of @chalidade/bbm-kendaraan. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Trip {
    litres: number;
    cost: number;
    perPerson: number;
    perKm: number;
}
/** Fuel for `km` (doubled when `roundTrip`) at `kmPerL`, split between `people`. */
export declare function tripCost(km: number, kmPerL: number, price: number, people: number, roundTrip: boolean, extra?: number): Trip | null;
export interface Tax {
    base: number;
    pkb: number;
    opsen: number;
    swdkllj: number;
    yearly: number;
    fiveYear: number;
    rate: number;
}
/** Yearly STNK tax estimate. `order` is the ownership order (1 = first vehicle under that name/address). */
export declare function vehicleTax(njkb: number, kind: VehicleKind, order: number, rates: number[], opsenPct: number): Tax | null;

/** Date the fuel prices below were checked. */
export declare const FUEL_AS_OF = "2026-12-01";
/**
 * Pertamina prices per litre in Jabodetabek from 1 December 2026 (unchanged
 * since 2 September 2026). Source: Katadata & VIVA, 1 Dec 2026, quoting
 * Pertamina Patra Niaga. Other regions differ slightly.
 */
export declare const FUELS: {
    id: string;
    name: string;
    price: number;
}[];
export declare const TAX_AS_OF = "2026-12-01";
export type VehicleKind = 'motor' | 'mobil';
/**
 * PKB rate by ownership order (1st, 2nd, ... 5th or more), in percent of the
 * tax base (NJKB × bobot).
 * - DKI Jakarta: Perda DKI 1/2024, 2% to 6% progressive; no opsen (no kab/kota).
 * - Other provinces: UU 1/2022 (HKPD) caps the 1st ownership at 1.2% and the
 *   progressive rate at 6%, and adds opsen PKB of 66% for the kab/kota. Each
 *   province sets its own numbers, so the "Provinsi lain" preset is the cap.
 */
export declare const PRESETS: {
    id: string;
    name: string;
    rates: number[];
    opsen: number;
}[];
/** Bobot (weight) for the tax base, Permendagri on NJKB: motor 1.0, passenger car 1.05. */
export declare const BOBOT: Record<VehicleKind, number>;
/**
 * SWDKLLJ (Jasa Raharja) per year: motor above 50 cc up to 250 cc Rp35.000,
 * sedan/minibus/jeep Rp143.000 (PMK 15 & 16/2017). Plus Rp3.000 card fee is
 * sometimes charged; left out.
 */
export declare const SWDKLLJ: Record<VehicleKind, number>;
/** PNBP Polri (PP 76/2020): new STNK and new plates, paid at the 5-yearly renewal. */
export declare const STNK_NEW: Record<VehicleKind, number>;
export declare const TNKB_NEW: Record<VehicleKind, number>;

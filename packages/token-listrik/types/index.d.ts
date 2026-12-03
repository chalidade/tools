// Public types of @chalidade/token-listrik. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** Date these figures were last reviewed (shown to the user). */
export declare const TARIF_AS_OF = "2025-03-01";
/** Source: Peraturan Menteri ESDM and PLN's published tariff adjustments. */
export declare const TARIF_SOURCE = "PLN / Kementerian ESDM";
/** Rupiah per kWh, before PPJ. */
export interface Golongan {
    id: string;
    label: [string, string];
    rate: number;
    /** Whether PPN is normally charged for this class (larger/commercial connections). */
    ppn: boolean;
}
export declare const GOLONGAN: Golongan[];
/** PPJ (pajak penerangan jalan) differs per region; this is only a starting value. */
export declare const DEFAULT_PPJ = 3;
/** PPN on electricity for the classes flagged above. */
export declare const PPN_RATE = 11;

export interface TokenInput {
    /** Amount paid, rupiah. */
    amount: number;
    /** Admin fee charged by the seller/bank, rupiah. */
    admin: number;
    /** Tariff per kWh before taxes. */
    rate: number;
    /** PPJ percent, e.g. 3. */
    ppjPct: number;
    /** PPN percent applied on top, 0 when not applicable. */
    ppnPct: number;
}
export interface TokenResult {
    /** Amount left after admin. */
    net: number;
    /** Energy cost before taxes. */
    energy: number;
    ppj: number;
    ppn: number;
    kwh: number;
}
/**
 * Pay = energy × (1 + PPJ) × (1 + PPN), with energy = kWh × tariff. We work
 * backwards from the amount paid. kWh is rounded down to 2 decimals like the token.
 */
export declare function tokenKwh(i: TokenInput): TokenResult;
/** Days a token lasts at a given daily use (kWh/day); null without a use figure. */
export declare function daysLeft(kwh: number, perDay: number): number | null;

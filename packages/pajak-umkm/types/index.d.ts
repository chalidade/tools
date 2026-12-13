// Public types of @chalidade/pajak-umkm. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const TAX_AS_OF = "2026-12-01";
/**
 * PPN: the statutory rate is 12% (UU HPP), but for ordinary goods and
 * services the base is 11/12 of the price (PMK 131/2024), so the effective
 * rate is 11%. Luxury goods (PPnBM) pay the full 12%.
 */
export declare const VAT_PRESETS: readonly [{
    readonly id: "umum";
    readonly rate: 11;
    readonly label: readonly ["Barang/jasa umum (12% × 11/12 = 11%)", "Ordinary goods/services (12% × 11/12 = 11%)"];
}, {
    readonly id: "mewah";
    readonly rate: 12;
    readonly label: readonly ["Barang mewah (12%)", "Luxury goods (12%)"];
}];
/**
 * PPh final UMKM (PP 55/2022 as amended by PP 20/2026): 0.5% of gross
 * turnover for individuals, single-founder companies (PT perorangan) and
 * cooperatives with turnover up to Rp4.8 billion a year. Individuals pay
 * nothing on the first Rp500 million of turnover each year.
 */
export declare const UMKM_RATE = 0.5;
export declare const UMKM_CEILING = 4800000000;
export declare const UMKM_FREE_INDIVIDUAL = 500000000;
export declare function addVat(price: number, ratePct: number): {
    base: number;
    vat: number;
    total: number;
};
export declare function splitVat(total: number, ratePct: number): {
    base: number;
    vat: number;
    total: number;
};
export type Payer = 'individual' | 'company';
export interface MonthTax {
    month: number;
    omzet: number;
    cumulative: number;
    taxable: number;
    tax: number;
}
/** Month-by-month tax for a year: the free allowance is used up by the earliest months. */
export declare function umkmYear(omzet: number[], payer: Payer, ratePct?: number, free?: number): {
    rows: MonthTax[];
    omzet: number;
    tax: number;
    overCeiling: boolean;
};

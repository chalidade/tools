// Public types of @chalidade/rab-sederhana. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface LineItem {
    id: string;
    name: string;
    unit: string;
    /** As typed, so "1,5" or "1.500" stay as the person wrote them. */
    qty: string;
    price: string;
}
export interface Section {
    id: string;
    name: string;
    items: LineItem[];
}
export interface Adjustments {
    /** Overhead & profit (jasa kontraktor), percent of the subtotal. */
    overhead: number;
    /** VAT, percent of subtotal + overhead. */
    vat: number;
}
export declare const itemTotal: (it: LineItem) => number;
export declare const sectionTotal: (s: Section) => number;
export declare function totals(sections: Section[], adj: Adjustments): {
    subtotal: number;
    overhead: number;
    vat: number;
    total: number;
    rounded: number;
};
/** I, II, III … for section headings. */
export declare function roman(k: number): string;

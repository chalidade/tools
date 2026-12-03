// Public types of @chalidade/patungan. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Item = {
    id: number;
    name: string;
    price: number;
    /** Person ids who share this item. Empty = everyone. */
    who: number[];
};
export type Person = {
    id: number;
    name: string;
};
export type Mode = 'equal' | 'items';
export type Rounding = 'exact' | 100 | 500 | 1000;
export type Share = {
    person: Person;
    subtotal: number;
    service: number;
    tax: number;
    /** Amount to pay, whole rupiah (rounded up if a rounding step is chosen). */
    total: number;
};
export type Split = {
    subtotal: number;
    service: number;
    tax: number;
    grand: number;
    shares: Share[];
    /** What people pay beyond the bill because of rounding up (0 when exact). */
    extra: number;
};
export declare const num: (s: string) => number;
/**
 * Split `total` whole units across `weights` proportionally so the parts add up
 * to exactly `total` (largest-remainder method; ties go to the earlier index).
 */
export declare function apportion(total: number, weights: number[]): number[];
export declare function splitBill(opts: {
    people: Person[];
    items: Item[];
    mode: Mode;
    /** Used in 'equal' mode as the bill subtotal. */
    equalTotal: number;
    servicePct: number;
    taxPct: number;
    rounding: Rounding;
}): Split | null;
export declare function summaryText(split: Split, o: {
    title: string;
    rp: (n: number) => string;
    labels: {
        subtotal: string;
        service: string;
        tax: string;
        total: string;
        extra: string;
        each: string;
    };
}): string;

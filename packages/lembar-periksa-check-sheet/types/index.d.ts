// Public types of @chalidade/lembar-periksa-check-sheet. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Sheet {
    title: string;
    line: string;
    date: string;
    defects: {
        id: string;
        name: string;
    }[];
    slots: string[];
    /** Counts by `<defect id>:<slot index>`. */
    counts: Record<string, number>;
    /** Units checked by slot index, as typed. */
    checked: Record<string, string>;
}
export declare const cell: (defect: string, slot: number) => string;
export declare const countAt: (s: Pick<Sheet, "counts">, defect: string, slot: number) => number;
export interface Summary {
    /** Totals in the order of `defects`. */
    byDefect: number[];
    /** Totals in the order of `slots`. */
    bySlot: number[];
    total: number;
    checked: number;
    /** Defects per million units checked, or null when nothing was checked. */
    dppm: number | null;
}
export declare function summarize(s: Pick<Sheet, 'defects' | 'slots' | 'counts' | 'checked'>): Summary;

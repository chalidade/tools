// Public types of @chalidade/kas. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Kind = 'kas' | 'arisan';
export type Period = 'bulan' | 'minggu';
export interface CashEntry {
    id: string;
    date: string;
    type: 'in' | 'out';
    amount: number;
    note: string;
}
export type DrawEntry = {
    name: string;
    at: number;
    round: number;
};
export interface Group {
    id: string;
    createdAt: number;
    name: string;
    kind: Kind;
    members: string[];
    dues: number;
    period: Period;
    /** Period key → members who paid. */
    paid: Record<string, string[]>;
    cash: CashEntry[];
    draws: DrawEntry[];
}
export declare const periodKey: (p: Period, d?: Date) => string;
/** The period before/after `key`. */
export declare function shiftPeriod(p: Period, key: string, by: number): string;
export declare function periodLabel(p: Period, key: string, loc: string): string;
export declare function totals(g: Group): {
    dues: number;
    cashIn: number;
    cashOut: number;
    balance: number;
};
/** WhatsApp-ready report for one period. */
export declare function report(g: Group, key: string, loc: string, rupiah: (n: number) => string, t: (id: string, en: string) => string): string;

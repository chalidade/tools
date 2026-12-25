// Public types of @chalidade/catatan-keuangan. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type TxType = 'in' | 'out';
export interface Tx {
    id: string;
    createdAt: number;
    /** YYYY-MM-DD */
    date: string;
    type: TxType;
    amount: number;
    category: string;
    wallet: string;
    note: string;
    photo?: Blob;
}
export interface Settings {
    categories: Record<TxType, string[]>;
    wallets: string[];
    /** Monthly budget per spending category, rupiah. */
    budgets: Record<string, number>;
}
/** Starting categories and wallets, in the current language. */
export declare function defaultSettings(): Settings;
export declare const monthOf: (date: string) => string;
export interface MonthSummary {
    income: number;
    spending: number;
    byCategory: Map<string, number>;
}
export declare function summarize(txs: Tx[]): MonthSummary;
/** Balance per wallet over all time. */
export declare function walletBalances(txs: Tx[]): Map<string, number>;
/** Income and spending for the last `n` months ending at `month` (YYYY-MM). */
export declare function lastMonths(txs: Tx[], month: string, n?: number): {
    month: string;
    income: number;
    spending: number;
}[];

export interface ReceiptGuess {
    store: string;
    date: string | null;
    total: number | null;
    items: {
        name: string;
        amount: number;
    }[];
    text: string;
}
/** "12.500", "12,500", "Rp12.500,00", "12500" → 12500. Rupiah have no cents, so a trailing ",00"/".00" is dropped. */
export declare function parseAmount(s: string): number | null;
export declare function parseReceipt(text: string): ReceiptGuess;

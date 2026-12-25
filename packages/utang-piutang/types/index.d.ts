// Public types of @chalidade/utang-piutang. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Side = 'piutang' | 'utang';
export interface Entry {
    id: string;
    /** YYYY-MM-DD */
    date: string;
    type: 'pinjam' | 'bayar';
    amount: number;
    note: string;
    photo?: Blob;
}
export interface Person {
    id: string;
    createdAt: number;
    name: string;
    phone: string;
    /** piutang: they owe me; utang: I owe them. */
    side: Side;
    due: string;
    entries: Entry[];
}
export declare function balance(p: Person): {
    lent: number;
    paid: number;
    left: number;
    over: number;
};
export declare function totals(people: Person[], today: string): {
    piutang: number;
    utang: number;
    overdue: number;
};
/**
 * Polite reminder messages, [label, text]. `en` picks the interface language of
 * the labels; the texts are Indonesian, since they go to Indonesian contacts,
 * unless `textEn` asks for English ones.
 */
export declare function templates(p: Person, en?: boolean, textEn?: boolean): [string, string][];

// Public types of @chalidade/big-five. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Factor = 'E' | 'A' | 'C' | 'S' | 'O';
export interface Item {
    f: Factor;
    plus: boolean;
    en: string;
    id: string;
}
export declare const ITEMS: Item[];
/** Per factor: 10 items, each 1–5 (reversed for − items) → 10–50. Unanswered items count as 3. */
export declare function scores(answers: (number | null)[]): Record<Factor, number>;

// Public types of @chalidade/gaya-belajar. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Style = 'visual' | 'auditory' | 'kinesthetic';
export declare const STYLES: Style[];
type Pair = [string, string];
export interface Question {
    q: Pair;
    o: [Pair, Pair, Pair];
}
export declare const QUESTIONS: Question[];
/** Count of picks per style → share in percent, rounded so the three add up to 100. */
export declare function scores(picks: (number | null)[]): Record<Style, number>;
/** Styles within 8 points of the top one are all "strong"; one clear winner otherwise. */
export declare function leading(pct: Record<Style, number>): Style[];

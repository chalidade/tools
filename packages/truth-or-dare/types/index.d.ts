// Public types of @chalidade/truth-or-dare. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Level = 'family' | 'friends' | 'couple' | 'office';
export type Card = [string, string];
export declare const LEVELS: {
    id: Level;
    label: [string, string];
}[];
export declare const TRUTHS: Record<Level, Card[]>;
export declare const DARES: Record<Level, Card[]>;

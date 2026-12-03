// Public types of @chalidade/undian. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** Uniform integer in [0, n) from crypto.getRandomValues, without modulo bias. */
export declare function randomInt(n: number): number;
export declare function parseNames(text: string): string[];
/** Remove duplicates (case-insensitive), keeping the first spelling. */
export declare function uniqueNames(names: string[]): string[];
export type DrawEntry = {
    name: string;
    at: number;
    round: number;
};
export type Mode = 'random' | 'arisan';
/** Names still eligible: arisan excludes winners of the current round. */
export declare function eligible(names: string[], history: DrawEntry[], mode: Mode, round: number): string[];
/** The round the next arisan draw belongs to: a new one starts once everyone has won. */
export declare function currentRound(names: string[], history: DrawEntry[]): number;
export declare function pick(pool: string[]): string | null;

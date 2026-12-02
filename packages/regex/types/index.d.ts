// Public types of @chalidade/regex. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface RegexJob {
    pattern: string;
    flags: string;
    text: string;
    replace: string | null;
}
export interface RegexMatch {
    index: number;
    text: string;
    groups: (string | undefined)[];
    named: Record<string, string | undefined> | null;
}
export type RegexReply = {
    matches: RegexMatch[];
    capped: boolean;
    replaced: string | null;
} | {
    error: string;
};
/** All matches (at most 2000) and the replaced text. A pattern that backtracks forever blocks the caller: run it in a worker you can kill. */
export declare function runRegex({ pattern, flags, text, replace }: RegexJob): RegexReply;
/** The name of each capture group in order (undefined for unnamed ones), read from the pattern itself. */
export declare function groupNames(pattern: string): (string | undefined)[];

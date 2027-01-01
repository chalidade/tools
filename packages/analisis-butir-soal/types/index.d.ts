// Public types of @chalidade/analisis-butir-soal. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Parsed {
    names: string[];
    /** answers[student][item], upper-case letter or "1"/"0" */
    answers: string[][];
    key: string[] | null;
    items: number;
}
/** Reads rows pasted from a spreadsheet: a name, then one answer per item. */
export declare function parseSheet(text: string): Parsed;
/** Item and test statistics; the upper and lower groups are `groupShare` of the students each. */
export declare function analyse(p: Parsed, groupShare?: number): {
    totals: number[];
    items: {
        p: number;
        d: number;
        rpb: number;
        opts: Record<string, {
            all: number;
            upper: number;
            lower: number;
        }>;
        key: string | undefined;
    }[];
    kr20: number;
    mean: number;
    sd: number;
    groupSize: number;
    n: number;
};
export declare const difficulty: (p: number) => "hard" | "medium" | "easy";
/** Ebel's discrimination bands. */
export declare const discrimination: (d: number) => "excellent" | "good" | "fair" | "poor";

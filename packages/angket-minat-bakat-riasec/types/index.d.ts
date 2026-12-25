// Public types of @chalidade/angket-minat-bakat-riasec. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Code = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';
export declare const CODES: Code[];
export declare const TYPES: Record<Code, {
    name: [string, string];
    desc: [string, string];
    majors: [string, string];
    jobs: [string, string];
}>;
export declare const QUESTIONS: {
    code: Code;
    text: [string, string];
}[];
/** answers: question index → 0 (dislike), 1 (neutral), 2 (like). Returns score per type as 0–100%. */
export declare function score(answers: Record<number, number>): {
    pct: Record<Code, number>;
    order: Code[];
    code: string;
};

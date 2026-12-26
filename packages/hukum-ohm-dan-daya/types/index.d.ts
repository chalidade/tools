// Public types of @chalidade/hukum-ohm-dan-daya. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Q = 'V' | 'I' | 'R' | 'P';
export declare function solveDc(known: Partial<Record<Q, number>>): Record<Q, number> | null;
export type Phase = 1 | 3;
/** AC: from voltage, cos φ and either current or real power. */
export declare function solveAc(phase: Phase, V: number, pf: number, by: 'I' | 'P', value: number): {
    I: number;
    P: number;
    S: number;
    Q: number;
} | null;

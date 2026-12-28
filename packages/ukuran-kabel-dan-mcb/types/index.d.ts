// Public types of @chalidade/ukuran-kabel-dan-mcb. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Metal = 'cu' | 'al';
export declare const SIZES: readonly [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120];
/** Ambient temperature correction for PVC insulation (IEC 60364-5-52 table B.52.14). */
export declare const AMBIENT: Record<number, number>;
export declare const MCB: readonly [2, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125];
export interface Input {
    phase: 1 | 3;
    /** Watts. */
    load: number;
    volts: number;
    pf: number;
    /** One-way length in metres. */
    length: number;
    metal: Metal;
    /** Allowed voltage drop in percent. */
    maxDrop: number;
    /** Extra current margin in percent (future loads, motor start). */
    margin: number;
    /** °C around the cable: 40 for runs above a ceiling or under a roof. */
    ambient: number;
}
export declare const ampacity: (metal: Metal, size: number, phase: 1 | 3, ambient?: number) => number | undefined;
export declare function dropPercent(i: Input, current: number, size: number): number;
export declare function size(i: Input): {
    ib: number;
    design: number;
    breaker: null;
    cable: null;
    byAmp: null;
    drop: number;
} | {
    ib: number;
    design: number;
    breaker: 2 | 4 | 6 | 10 | 16 | 25 | 50 | 32 | 125 | 40 | 20 | 63 | 80 | 100;
    cable: 1.5 | 2.5 | 4 | 6 | 10 | 16 | 25 | 35 | 50 | 70 | 95 | 120 | null;
    byAmp: 1.5 | 2.5 | 4 | 6 | 10 | 16 | 25 | 35 | 50 | 70 | 95 | 120 | null;
    drop: number;
} | null;

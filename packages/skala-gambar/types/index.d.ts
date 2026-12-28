// Public types of @chalidade/skala-gambar. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** The standard scales (1 : N), largest drawing first. */
export declare const SCALES: number[];
/** Millimetres in one unit. */
export declare const UNITS: {
    readonly mm: 1;
    readonly cm: 10;
    readonly m: 1000;
    readonly km: 1000000;
};
export type Unit = keyof typeof UNITS;
export interface Paper {
    name: string;
    /** mm, portrait. */
    width: number;
    height: number;
}
/** ISO A series. */
export declare const PAPERS: Paper[];
/** Length on paper at 1 : scale. */
export declare const toPaper: (realMm: number, scale: number) => number;
/** Real length of something measured on a 1 : scale drawing. */
export declare const toReal: (paperMm: number, scale: number) => number;
/** The standard scale nearest to 1 : n (by ratio, not difference). */
export declare const nearestScale: (n: number) => number;
/** The largest standard scale at which a real length fits the long side of a sheet, or null. */
export declare function fitScale(realMm: number, paper: Paper, marginMm?: number): number | null;

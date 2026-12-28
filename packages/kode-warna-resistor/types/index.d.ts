// Public types of @chalidade/kode-warna-resistor. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Color {
    key: string;
    id: string;
    en: string;
    hex: string;
    digit?: number;
    mult?: number;
    tol?: number;
    tcr?: number;
}
export declare const COLORS: Color[];
export declare const byKey: (k: string) => Color;
export type BandCount = 3 | 4 | 5 | 6;
/** Which colours each band position accepts. */
export declare function roles(count: BandCount): ('digit' | 'mult' | 'tol' | 'tcr')[];
export declare function decode(count: BandCount, keys: string[]): {
    ohms: number;
    tol: number;
    tcr: number | undefined;
    min: number;
    max: number;
};
/** Ohms → colour keys for 4- or 5-band; null if it needs more significant digits than the bands hold. */
export declare function encode(ohms: number, count: 4 | 5, tolKey: string): string[] | null;
/** Smallest standard series (E12, E24, E96) that contains this value. */
export declare function series(ohms: number): string | null;
/** Nearest E24 value, for "did you mean"; NaN for zero or less. */
export declare function nearestE24(ohms: number): number;
export declare function formatOhms(v: number, loc: string): string;
/** "4k7", "4.7k", "4,7 kΩ", "470R", "1M" → ohms. */
export declare function parseOhms(s: string): number;

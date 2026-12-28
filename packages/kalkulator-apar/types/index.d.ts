// Public types of @chalidade/kalkulator-apar. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Hazard = 'light' | 'ordinary' | 'extra';
export declare const NFPA_AREA: Record<Hazard, number>;
export declare const NFPA_RATING: Record<Hazard, string>;
export declare const SPACING_M = 15;
export declare function count(areaM2: number, hazard: Hazard, floors: number): {
    byNfpa: number;
    bySpacing: number;
    perFloor: number;
    total: number;
} | null;

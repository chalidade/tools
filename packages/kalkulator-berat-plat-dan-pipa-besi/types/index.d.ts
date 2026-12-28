// Public types of @chalidade/kalkulator-berat-plat-dan-pipa-besi. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const METALS: {
    key: string;
    id: string;
    en: string;
    density: number;
}[];
export type Shape = 'plate' | 'pipe' | 'box' | 'angle' | 'round' | 'square' | 'flat';
/** Cross-section in mm² (plate: area in m² × thickness handled separately). Dimensions in mm. */
export declare function section(shape: Shape, a: number, b: number, t: number): number;
/**
 * kg of one piece. Plate: a × b in mm, t in mm (length ignored).
 * Others: section in mm² × length in m.
 */
export declare function pieceKg(shape: Shape, a: number, b: number, t: number, lengthM: number, density: number): number;

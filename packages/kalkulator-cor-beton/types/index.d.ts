// Public types of @chalidade/kalkulator-cor-beton. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Mix {
    grade: string;
    /** Characteristic strength f'c in MPa, for reference. */
    fc: number;
    cement: number;
    sand: number;
    gravel: number;
    water: number;
}
export declare const MIXES: Mix[];
/** Loose bulk densities used to turn kg into m³ (SNI 7394:2008 appendix). */
export declare const SAND_KG_M3 = 1400;
export declare const GRAVEL_KG_M3 = 1350;
export type Shape = 'kolom' | 'balok' | 'plat' | 'footplat' | 'silinder';
/**
 * Volume in m³ of one member. Column (kolom) and beam (balok): a × b cm
 * section, c m long. Slab (plat) and pad footing (footplat): a × b m, c cm
 * thick. Bored pile (silinder): a cm diameter, c m deep, b unused.
 */
export declare function volume(shape: Shape, a: number, b: number, c: number): number;
export declare function materials(m3: number, mix: Mix, bagKg: number, waste: number): {
    volume: number;
    cementKg: number;
    bags: number;
    sandM3: number;
    gravelM3: number;
    waterL: number;
};

// Public types of @chalidade/bahan-bangunan. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Room {
    length: number;
    width: number;
    height: number;
    /** Doors and windows to leave out of the wall area, m². */
    openings: number;
}
export declare const floorArea: (r: Room) => number;
export declare const wallArea: (r: Room) => number;
export interface Tiles {
    area: number;
    tiles: number;
    boxes: number;
    cementBags: number;
    sandM3: number;
}
/** Tiles of `sideCm` × `side2Cm`, `perBox` a box. Rounded up to whole tiles and boxes after the reserve. */
export declare function tiles(area: number, sideCm: number, side2Cm: number, perBox: number, reserve: number, bagKg: number): Tiles | null;
export interface Paint {
    area: number;
    litres: number;
    cans: number;
}
export declare function paint(area: number, coats: number, m2PerL: number | undefined, canL: number, reserve: number): Paint | null;
export interface Wall {
    area: number;
    blocks: number;
    cementBags: number;
    sandM3: number;
    /** AAC thin-bed mortar bags. */
    mortarBags: number;
}
export declare function wall(area: number, kind: 'bata' | 'hebel', reserve: number, bagKg: number, mortarBagKg?: number): Wall | null;
export interface Plaster {
    area: number;
    cementBags: number;
    sandM3: number;
}
/** Plaster (and skim coat when `skim`) over `area` m² of wall face. */
export declare function plaster(area: number, skim: boolean, reserve: number, bagKg: number): Plaster | null;

export declare const DATA_AS_OF = "2026-12-01";
/** Half-brick wall, 1 PC : 4 sand mortar, per m². */
export declare const BRICK: {
    pcs: number;
    cementKg: number;
    sandM3: number;
};
/** AAC block (hebel) 60×20 cm, 10 cm thick, per m²: 8.33 blocks; thin-bed mortar ±3.5 kg (25 kg/±7 m² by makers). */
export declare const AAC: {
    pcs: number;
    mortarKg: number;
};
/** Plaster 1 PC : 4 sand, 15 mm, per m². */
export declare const PLASTER: {
    cementKg: number;
    sandM3: number;
};
/** Skim coat (acian), per m². */
export declare const SKIM: {
    cementKg: number;
};
/** Wall paint: ±10 m² per litre per coat for interior emulsion on smooth plaster (maker data 9–12 m²/L). */
export declare const PAINT_M2_PER_L = 10;
/** Floor tile: setting 1 PC : 4 sand ≈ 10 kg cement and 0.045 m³ sand per m² (AHSP, ceramic 40×40). */
export declare const TILE_BED: {
    cementKg: number;
    sandM3: number;
};
export declare const DEFAULT_RESERVE = 10;

// Public types of @chalidade/mesh-gradient. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface MeshPoint {
    x: number;
    y: number;
    color: string;
}
export interface MeshOpts {
    points: MeshPoint[];
    /** 0–100 */
    grain: number;
    /** Higher = sharper colour areas (IDW power). */
    sharpness: number;
}
/** Draws the mesh into ctx at W × H. */
export declare function drawMesh(ctx: CanvasRenderingContext2D, W: number, H: number, o: MeshOpts): void;
/** A CSS approximation: one radial gradient per point over the first colour. */
export declare function meshCss(points: MeshPoint[]): string;
/** A few colours that go together: one random hue and its neighbours in OKLCH. */
export declare function randomColors(n: number): string[];
export declare function randomPoints(n: number): MeshPoint[];
export type PatternId = 'dots' | 'lines' | 'grid' | 'waves' | 'zigzag' | 'triangles' | 'checker';
export interface PatternOpts {
    kind: PatternId;
    fg: string;
    bg: string;
    /** Tile size in px. */
    size: number;
    /** Line width / dot radius, px. */
    weight: number;
}
/** The repeating tile as SVG markup (size × size). */
export declare function patternTile(o: PatternOpts): string;
export declare function patternSvg(o: PatternOpts, W: number, H: number): string;
export declare function patternCss(o: PatternOpts): string;

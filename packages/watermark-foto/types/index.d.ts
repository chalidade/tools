// Public types of @chalidade/watermark-foto. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Position = 'tl' | 'tc' | 'tr' | 'ml' | 'mc' | 'mr' | 'bl' | 'bc' | 'br' | 'tile';
export declare const POSITIONS: Position[];
export interface Placement {
    /** Centre of the mark. */
    x: number;
    y: number;
    /** Rotation in radians. */
    angle: number;
}
export interface LayoutOpts {
    position: Position;
    /** Space around a single mark, % of the shorter side. */
    margin: number;
    /** Gap between tiles, % of the mark's own size. */
    spacing: number;
    /** Rotation of the repeated pattern, degrees. */
    angle: number;
}
/** Centres for a mark of size mw × mh on a W × H photo. */
export declare function placeMarks(W: number, H: number, mw: number, mh: number, o: LayoutOpts): Placement[];
/** Size to fit `max` on the longer side, never enlarging; 0 keeps the original. */
export declare function fitSize(w: number, h: number, max: number): {
    w: number;
    h: number;
};

export interface MarkOpts extends LayoutOpts {
    kind: 'text' | 'logo';
    text: string;
    color: 'white' | 'black';
    /** Width of one mark, % of the photo's width. */
    size: number;
    /** 0–100. */
    opacity: number;
}
type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export interface Logo {
    source: CanvasImageSource;
    width: number;
    height: number;
}
/** Draws `photo` at W × H and the watermark over it. */
export declare function renderMarked(ctx: Ctx, photo: CanvasImageSource, W: number, H: number, o: MarkOpts, logo: Logo | null): void;

export interface ProcessOpts {
    mark: MarkOpts;
    /** Longer side in px; 0 keeps the original size. */
    maxSide: number;
    format: 'auto' | 'jpg' | 'png';
    quality: number;
}
export declare function outputType(file: {
    type: string;
}, format: ProcessOpts['format']): "image/jpeg" | "image/png";
export declare function loadLogo(blob: Blob): Promise<Logo & {
    close: () => void;
}>;
export declare function processPhoto(file: Blob, o: ProcessOpts, logo: Logo | null): Promise<Blob>;

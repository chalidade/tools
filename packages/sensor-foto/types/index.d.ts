// Public types of @chalidade/sensor-foto. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Region = {
    kind: 'rect';
    x: number;
    y: number;
    w: number;
    h: number;
} | {
    kind: 'brush';
    size: number;
    points: {
        x: number;
        y: number;
    }[];
};
export type Mode = 'black' | 'pixel' | 'blur';
/** Normalises a drag between two corners into a positive-size rect. */
export declare function rectFrom(a: {
    x: number;
    y: number;
}, b: {
    x: number;
    y: number;
}): Region;
/** Block size for the pixelate effect, from the 1–10 strength slider. */
export declare const pixelBlock: (width: number, level: number) => number;
/** Blur radius for the blur effect, from the 1–10 strength slider. */
export declare const blurRadius: (width: number, level: number) => number;
/** Approximate Gaussian blur: three box blur passes in each direction. Returns a new array. */
export declare function blurRGBA(data: Uint8ClampedArray, w: number, h: number, radius: number): Uint8ClampedArray<ArrayBufferLike>;
/** Averages each block×block cell into one flat colour. Returns a new array. */
export declare function pixelateRGBA(data: Uint8ClampedArray, w: number, h: number, block: number): Uint8ClampedArray<ArrayBuffer>;

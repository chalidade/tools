// Public types of @chalidade/mockup. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Frame = 'browser' | 'phone' | 'laptop' | 'none';
export type Ratio = 'auto' | '16:9' | '4:3' | '1:1' | '4:5' | '9:16';
export interface Scene {
    frame: Frame;
    dark: boolean;
    /** Solid colour, or a two-stop gradient "a,b". */
    background: string;
    backgroundImage: CanvasImageSource | null;
    backgroundSize: {
        width: number;
        height: number;
    } | null;
    transparent: boolean;
    shadow: boolean;
    /** Space around the device, as a share of its larger side. */
    padding: number;
    ratio: Ratio;
    url: string;
}
export declare const RATIOS: Record<Exclude<Ratio, 'auto'>, number>;
/** Draws the whole picture: background, shadow, device, screenshot. */
export declare function drawMockup(canvas: HTMLCanvasElement, shot: CanvasImageSource, sw: number, sh: number, scene: Scene): void;

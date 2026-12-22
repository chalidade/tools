// Public types of @chalidade/ukuran-sosmed. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type FitMode = 'crop' | 'blur' | 'color';
export interface FitOpts {
    mode: FitMode;
    /** Focus point for 'crop', 0–1 per axis. */
    fx: number;
    fy: number;
    /** Background for 'color'. */
    color: string;
    /** Extra zoom for 'crop' (1 = just covers the frame). */
    zoom?: number;
}
type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
/** Source rectangle of ratio W/H that covers the frame, shifted by the focus point. */
export declare function coverSource(iw: number, ih: number, W: number, H: number, fx: number, fy: number, zoom?: number): {
    sx: number;
    sy: number;
    sw: number;
    sh: number;
};
/** Where the whole picture sits inside the frame (contain). */
export declare function containRect(iw: number, ih: number, W: number, H: number): {
    x: number;
    y: number;
    w: number;
    h: number;
};
export declare function drawFitted(ctx: Ctx, img: CanvasImageSource, iw: number, ih: number, W: number, H: number, o: FitOpts): void;

export interface SocialSize {
    id: string;
    /** [id, en] */
    label: [string, string];
    group: string;
    w: number;
    h: number;
    /** Shown as a circle on the network (profile photos): preview draws the circle. */
    round?: boolean;
}
export declare const CHECKED = "2026-12-11";
export declare const SIZES: SocialSize[];

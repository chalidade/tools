// Public types of @chalidade/teleprompter. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface PrompterSettings {
    text: string;
    /** Scroll speed in CSS pixels per second. */
    speed: number;
    /** Font size in CSS pixels. */
    size: number;
    /** Side margin in percent of the screen width. */
    margin: number;
    /** Flip the text left-right for a beam-splitter glass. */
    mirror: boolean;
}
export declare const PROMPTER_DEFAULTS: PrompterSettings;
export declare const SPEED_MIN = 5;
export declare const SPEED_MAX = 300;
export declare const SPEED_STEP = 5;
/** Saved settings merged over the defaults, or the defaults when they are not settings. */
export declare function restoreSettings(saved: unknown): PrompterSettings;
export declare const clampSpeed: (speed: number) => number;
export declare function wordCount(text: string): number;
/**
 * The scroll position after `dt` seconds. Driven by frame time, so the speed
 * is the same on 60 and 120 Hz screens; a long gap (a background tab) counts
 * as at most 0.1 s, so the text never jumps.
 */
export declare const advance: (pos: number, speed: number, dt: number) => number;
/** Whole minutes to scroll `scrollPx` pixels at `speed` px/s. */
export declare const scrollMinutes: (scrollPx: number, speed: number) => number;

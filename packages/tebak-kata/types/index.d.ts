// Public types of @chalidade/tebak-kata. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Pair = [string, string];
export declare const CATEGORIES: {
    id: string;
    label: Pair;
    words: Pair[];
}[];

/** Up-component of the screen's normal from beta/gamma: +1 screen to the ceiling, −1 screen to the floor. */
export declare const faceUp: (beta: number, gamma: number) => number;

// Public types of @chalidade/chmod. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const ROLES: readonly ["user", "group", "other"];
export declare const BITS: readonly ["r", "w", "x"];
/** mode → [[r,w,x] ×3] */
export declare const toGrid: (mode: number) => boolean[][];
export declare const fromGrid: (g: boolean[][], special: number) => number;
export declare const octal: (mode: number) => string;
/** rwxr-xr-x with s/S/t/T for special bits, like `ls -l`. */
export declare function symbolic(mode: number): string;
/** Reads "755", "0755", "rwxr-xr-x" or "-rwxr-xr-x" → mode, or null. */
export declare function parseMode(input: string): number | null;

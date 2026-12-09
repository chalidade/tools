// Public types of @chalidade/batch-rename. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface RenameInput {
    /** Original file name, with extension. */
    name: string;
    /** File modified time (ms). */
    modified: number;
    /** Photo date from EXIF (ms), when the file has one. */
    taken?: number;
}
export interface RenameOptions {
    pattern: string;
    start: number;
    step: number;
    /** Minimum digits for {n}. */
    pad: number;
    /** Keeps the original extension (lower-cased) when true. */
    keepExt: boolean;
    caseMode: 'keep' | 'lower' | 'upper';
}
/** Characters Windows, macOS and Android refuse in a file name. */
export declare function cleanName(s: string): string;
export declare function splitName(name: string): [string, string];
/**
 * Tokens: {n} running number, {name} original name, {date} file date,
 * {time} file time, {photo} photo date (falls back to the file date),
 * {photo-time}. Anything else is kept as typed.
 */
export declare function newName(f: RenameInput, index: number, o: RenameOptions): string;
/** Names for all files; a repeat gets " (2)", " (3)" so nothing overwrites another inside the ZIP. */
export declare function renameAll(files: RenameInput[], o: RenameOptions): string[];
/** Reads "2024:05:17 14:03:09" (EXIF) as local time. */
export declare function parseExifDate(s: string | undefined): number | undefined;

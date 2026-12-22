// Public types of @chalidade/http-status. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** [code, name, Indonesian meaning, English meaning, Indonesian when/fix, English when/fix] */
export type Row = [number, string, string, string, string, string];
export declare const CODES: Row[];
/** [first digit, Indonesian label, English label] */
export declare const CLASSES: [string, string, string][];

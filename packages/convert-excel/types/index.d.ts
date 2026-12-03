// Public types of @chalidade/convert-excel. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Out = 'xlsx' | 'csv' | 'json';
export type Separator = ',' | ';' | '\t';
export type Value = string | number | boolean | Date | null;
export interface Table {
    name: string;
    headers: string[];
    rows: Value[][];
}
export interface OutSheet {
    name: string;
    headers: string[];
    rows: Value[][];
}
/** The file is not a readable workbook or CSV. */
export declare class UnreadableFileError extends Error {
}
/** CSV cells arrive as text: give numbers back their type, but keep "0812…" and "007" as text. */
export declare function typed(v: Value): Value;
export declare function readAny(file: File): Promise<Table[]>;
/** CSV with a BOM, so Excel opens accents and non-Latin text right. */
export declare function toCsv(t: OutSheet, sep: Separator): string;
export declare function toJsonRows(t: OutSheet): {
    [k: string]: string | number | boolean | null;
}[];
/** The converted file: one workbook, one CSV/JSON, or a ZIP of CSVs (several sheets). */
export declare function convertTables(tables: Table[], out: Out, opts: {
    sep: Separator;
    base: string;
}): Promise<{
    blob: Blob;
    name: string;
}>;

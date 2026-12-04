// Public types of @chalidade/merge-excel. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Value = string | number | boolean | Date | null;
export interface Table {
    name: string;
    headers: string[];
    rows: Value[][];
}
/** Parses CSV text (comma, semicolon or tab; quotes; CRLF). Returns rows of strings. */
export declare function parseCsv(text: string): string[][];
/** CSV text with a BOM so Excel opens accents and non-Latin text correctly. */
export declare function toCsv(headers: string[], rows: Value[][]): string;
/** Turns raw rows (first row = titles) into a Table with usable, unique titles. */
export declare function toTable(name: string, raw: Value[][], columnLabel?: string): Table;
export interface Merged {
    headers: string[];
    rows: Value[][];
}
export interface MergeOptions {
    /** Match columns by their titles (case/space-insensitive); otherwise by position. */
    byTitle: boolean;
    /** Add a first column saying which file/sheet each row came from. */
    sourceColumn?: string;
}
/** Stacks tables into one. Titles are matched ignoring case and extra spaces. */
export declare function mergeTables(tables: Table[], opts: MergeOptions): Merged;
export interface Group {
    value: string;
    rows: Value[][];
}
export declare function valueLabel(v: Value, empty?: string): string;
/** Groups rows by the value in one column, in order of first appearance. */
export declare function splitByColumn(table: Table, column: number, empty?: string): Group[];
/** Excel sheet names: ≤ 31 chars, none of []:*?/\, unique (case-insensitively). */
export declare function sheetNames(names: string[]): string[];
/** File names that are safe on every OS and unique within the list. */
export declare function fileNames(names: string[], ext: string): string[];

export interface LoadedFile {
    id: number;
    name: string;
    tables: Table[];
}
export declare class UnreadableFileError extends Error {
}
export declare function readFile(file: File): Promise<Table[]>;
export interface OutSheet {
    name: string;
    headers: string[];
    rows: Value[][];
}
export declare function buildWorkbook(sheets: OutSheet[]): Promise<Blob>;
export declare function buildCsv(s: OutSheet): Blob;
/** One file per sheet (.xlsx or .csv), zipped. */
export declare function buildZip(sheets: OutSheet[], kind: 'xlsx' | 'csv'): Promise<Blob>;

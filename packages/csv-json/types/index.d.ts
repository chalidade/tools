// Public types of @chalidade/csv-json. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface CsvToJsonOptions {
    sep: CsvSeparator;
    header: boolean;
    types: boolean;
}
/** CSV text → rows (for the preview) and JSON text. */
export declare function csvToJson(text: string, { sep, header, types }: CsvToJsonOptions, indent: number): {
    rows: string[][];
    json: string;
};
/** JSON (an array of objects, an array of arrays, or one object) → rows and CSV text. */
export declare function jsonToCsv(text: string, sep: CsvSeparator): {
    rows: string[][];
    csv: string;
};

/** Separators CSV files use: "," by default, ";" from Excel in decimal-comma locales (e.g. Indonesian), tab from spreadsheets copied as text. */
export type CsvSeparator = ',' | ';' | '\t';
/** Guesses the separator from the first line, ignoring quoted text. */
export declare function detectSeparator(text: string): CsvSeparator;
/** RFC 4180 CSV reader: quoted fields, escaped quotes, line breaks inside quotes, CRLF. Blank rows are dropped. */
export declare function parseCsv(text: string, sep?: CsvSeparator): string[][];
/** Rows back to CSV text (CRLF line ends, as Excel writes them). */
export declare function toCsv(rows: string[][], sep?: CsvSeparator): string;

// Public types of @chalidade/kalender-cetak. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export { SUPPORTED_YEARS };
export interface Cell {
    /** Day of month. */
    day: number;
    iso: string;
    /** 0 = Sunday … 6 = Saturday. */
    weekday: number;
    holiday?: string;
    cuti: boolean;
    hijri?: number;
    pasaran?: string;
}
export interface Extras {
    hijri: boolean;
    pasaran: boolean;
}
/** Years with holiday data (the same list as the site's date tools). */
export declare const SUPPORTED_YEARS: number[];
export declare const daysInMonth: (y: number, m: number) => number;
/** Holidays of one year: date → name, and which of them are cuti bersama. */
export declare function yearHolidays(year: number): Map<string, {
    name: string;
    cuti: boolean;
}>;
/** The cells of month m (1–12) of a year, one per day. */
export declare function monthCells(year: number, m: number, extras: Extras, hol?: Map<string, {
    name: string;
    cuti: boolean;
}>): Cell[];
/** Rows of 7 (Sunday- or Monday-first) with null padding, for drawing a month grid. */
export declare function monthGrid(cells: Cell[], mondayFirst: boolean): (Cell | null)[][];
/** A day is shown red when it is a Sunday or a holiday (cuti bersama is a lighter red in print). */
export declare const isRed: (c: Cell) => boolean;
export declare const MONTHS: [string, string][];
export declare const WEEKDAYS: [string, string][];

export interface PdfOpts {
    year: number;
    scope: 'year' | 'months';
    size: 'a4' | 'a3';
    landscape: boolean;
    mondayFirst: boolean;
    extras: Extras;
    title: string;
    /** JPEG data URL of a logo/photo for the page header, if any, with its pixel size. */
    header?: {
        url: string;
        w: number;
        h: number;
    };
    lang: 'id' | 'en';
}
export declare function buildCalendarPdf(o: PdfOpts): Promise<Blob>;

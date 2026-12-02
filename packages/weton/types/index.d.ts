// Public types of @chalidade/weton. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const HARI: [string, string][];
export declare const PASARAN: string[];
export declare const WUKU: string[];
export declare const BULAN_JAWA: string[];
/** Nomor hari Julian untuk tanggal Gregorian (tengah malam UTC). */
export declare function jdn(y: number, m: number, d: number): number;
export declare function fromJdn(n: number): {
    y: number;
    m: number;
    d: number;
};
export interface Weton {
    jdn: number;
    hari: number;
    pasaran: number;
    neptuHari: number;
    neptuPasaran: number;
    neptu: number;
    wuku: number;
    hariDalamWuku: number;
}
export declare function wetonOfJdn(n: number): Weton;
export declare const wetonOf: (y: number, m: number, d: number) => Weton;
/** Tanggal Jawa (Sultan Agungan) dari kalender Hijriah tabular; bisa berbeda satu hari dari penetapan keraton. */
export declare function tanggalJawa(y: number, m: number, d: number): {
    day: number;
    month: number;
    year: number;
} | null;
/** Tanggal-tanggal Gregorian berikutnya yang memiliki hari + pasaran tertentu (selang 35 hari). */
export declare function findWeton(hari: number, pasaran: number, fromJdn0: number, count: number): number[];
export declare function validDate(y: number, m: number, d: number): boolean;

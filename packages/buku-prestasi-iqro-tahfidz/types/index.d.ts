// Public types of @chalidade/buku-prestasi-iqro-tahfidz. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** Surah 1…114, Indonesian transliteration. */
export declare const SURAH_NAMES: string[];
/** Verses per surah. */
export declare const AYAT: number[];
export declare const TOTAL_AYAT: number;
/** [surah, ayah] where juz 1…30 begin. */
export declare const JUZ_START: [number, number][];
/** Global verse index from 0. */
export declare const verseIndex: (surah: number, ayah: number) => number;
/** The juz (1–30) a verse is in. */
export declare const juzOf: (surah: number, ayah: number) => number;
/** Progress from [surah, from, to] ranges (overlaps count once): verses, and the share (0–1) of each juz and surah. */
export declare function memorized(ranges: [number, number, number][]): {
    count: number;
    juz: number[];
    surah: number[];
};

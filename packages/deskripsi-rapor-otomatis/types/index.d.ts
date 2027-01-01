// Public types of @chalidade/deskripsi-rapor-otomatis. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Opts {
    /** Passing score. */
    kktp: number;
    /** Score at or above which mastery is called "sangat baik". */
    high: number;
    /** Start with the student's name. */
    prefix: boolean;
    lang: 'id' | 'en';
}
/** Two sentences for one student; `scores` follow the order of `tps`, NaN for none. */
export declare function describe(name: string, tps: string[], scores: number[], o: Opts): string;

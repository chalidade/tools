// Public types of @chalidade/daftar-hadir. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Table {
    title: string;
    subtitle: string;
    /** PNG data URL. */
    logo?: string;
    columns: {
        header: string; /** relative width */
        w: number;
        align?: 'left' | 'center';
    }[];
    rows: string[][];
    /** Row height in pt (taller rows leave room for a signature). */
    rowHeight: number;
    paper: Paper;
    landscape: boolean;
    /** Signature block under the table ("Mengetahui, …"). */
    signer?: string;
}
export type Paper = 'a4' | 'f4' | 'letter';
/** "Ani\nBudi; Citra" or CSV text → names. The first column of a CSV; a "nama"/"name" header row is skipped. */
export declare function parseNames(text: string): string[];
/** Splits names over days as evenly as possible (round-robin), in order or shuffled. */
export declare function roster(names: string[], days: number, random: boolean): string[][];
export declare function tablePdf(t: Table): Promise<Blob>;
export declare function tableXlsx(t: Table): Promise<Blob>;

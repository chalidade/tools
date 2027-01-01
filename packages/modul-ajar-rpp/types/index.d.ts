// Public types of @chalidade/modul-ajar-rpp. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Block = {
    kind: 'title';
    text: string;
} | {
    kind: 'h';
    text: string;
} | {
    kind: 'p';
    text: string;
    bold?: boolean;
    italic?: boolean;
} | {
    kind: 'list';
    items: string[];
    ordered?: boolean;
    start?: number;
} | {
    kind: 'table';
    rows: string[][];
    header?: boolean;
    widths?: number[];
} | {
    kind: 'break';
};
/** The blocks as a Word document (A4 margins of 2 cm, Times New Roman). */
export declare function docxBlob(blocks: Block[]): Promise<Blob>;

export interface Plan {
    /** pm: Pembelajaran Mendalam (2025), km: Kurikulum Merdeka with P5. */
    frame: 'pm' | 'km';
    author: string;
    school: string;
    phase: string;
    subject: string;
    topic: string;
    time: string;
    year: string;
    cp: string;
    /** One objective per line, as are questions, activities, assessment and reflection. */
    tp: string;
    /** Indonesian names from `DIMENSIONS`. */
    dims: string[];
    meaning: string;
    questions: string;
    start: string;
    core: string;
    close: string;
    assess: string;
    media: string;
    reflect: string;
}
/**
 * Dimensions to tick, [Indonesian, English]: the eight "dimensi profil lulusan"
 * of Pembelajaran Mendalam (Kemendikdasmen, 2025) and Profil Pelajar Pancasila
 * (Kurikulum Merdeka, 2022).
 */
export declare const DIMENSIONS: Record<Plan['frame'], [string, string][]>;
/** The example the form starts with. */
export declare const blank: () => Plan;
/** The plan as a document, in the current language. */
export declare function planBlocks(d: Plan): Block[];

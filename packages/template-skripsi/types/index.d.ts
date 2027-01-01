// Public types of @chalidade/template-skripsi. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Chapter {
    title: string;
    subs: string[];
}
export interface Format {
    /** Margins in cm. */
    top: number;
    left: number;
    bottom: number;
    right: number;
    font: string;
    /** Points. */
    size: number;
    /** Line spacing: 1, 1.5 or 2. */
    spacing: number;
    /** First-line indent in cm. */
    indent: number;
    pageNum: 'bottom-center' | 'top-right' | 'bottom-right';
    /** Section labels: 1.1 or A. */
    subStyle: 'decimal' | 'letter';
}
/** What the cover and front matter say; empty fields become placeholders. */
export interface Info {
    kind: string;
    title: string;
    name: string;
    /** Student number. */
    nim: string;
    /** Study programme. */
    prodi: string;
    faculty: string;
    university: string;
    city: string;
    year: string;
    /** One per line. */
    advisors: string;
    purpose: string;
}
/** Which front matter pages to include. */
export interface Front {
    approval: boolean;
    statement: boolean;
    preface: boolean;
    abstractId: boolean;
    abstractEn: boolean;
    toc: boolean;
    tables: boolean;
    figures: boolean;
    appendices: boolean;
}
export interface Logo {
    data: ArrayBuffer;
    type: 'png' | 'jpg';
    /** Size in pixels, for the proportions. */
    w: number;
    h: number;
}
/** 4 → "IV". */
export declare const roman: (n: number) => string;
/** The label of section `i` (from 0): "2.1" or "A.". */
export declare const subLabel: (f: Format, chapter: number, i: number) => string;
/** Chapter outlines: quantitative, qualitative, engineering project. */
export declare const PRESETS: Record<'kuanti' | 'kuali' | 'ta', Chapter[]>;
/** The thesis skeleton as a Word document. */
export declare function buildDocx(info: Info, fmt: Format, front: Front, chapters: Chapter[], logo: Logo | null): Promise<Blob>;

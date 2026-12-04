// Public types of @chalidade/cv. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type CvLang = 'id' | 'en';
export type Layout = 'classic' | 'modern' | 'compact';
export type SectionId = 'summary' | 'experience' | 'education' | 'skills' | 'projects' | 'certs' | 'languages';
export declare const SECTION_IDS: SectionId[];
export declare const LAYOUTS: Layout[];
export interface Exp {
    role: string;
    org: string;
    place: string;
    period: string;
    /** One bullet per line. */
    bullets: string;
}
export interface Edu {
    school: string;
    degree: string;
    period: string;
    note: string;
}
export interface CvData {
    lang: CvLang;
    layout: Layout;
    name: string;
    headline: string;
    email: string;
    phone: string;
    location: string;
    /** One link per line (LinkedIn, portfolio, GitHub). */
    links: string;
    summary: string;
    experience: Exp[];
    education: Edu[];
    /** Separated by commas or new lines. */
    skills: string;
    /** One per line. */
    projects: string;
    certs: string;
    languages: string;
    order: SectionId[];
}
export declare const emptyExp: () => Exp;
export declare const emptyEdu: () => Edu;
/** Standard ATS headings, which is what parsers look for. */
export declare const HEADINGS: Record<SectionId, Record<CvLang, string>>;
export declare function sampleCv(lang: CvLang): CvData;
/** Reads a CV from JSON text (a file made by this tool). Unknown fields are dropped. */
export declare function parseCv(text: string): CvData | null;
export type DocBlock = {
    kind: 'entry';
    title: string;
    right: string;
    sub: string;
    bullets: string[];
} | {
    kind: 'text';
    text: string;
} | {
    kind: 'bullets';
    items: string[];
};
export interface CvDoc {
    name: string;
    headline: string;
    contact: string[];
    sections: {
        id: SectionId;
        heading: string;
        blocks: DocBlock[];
    }[];
}
/** Skills may be typed with commas, semicolons or new lines. */
export declare const skillList: (s: string) => string[];
export declare function buildDoc(d: CvData): CvDoc;
export declare const cvFileName: (d: CvData) => string;

interface Style {
    serif: boolean;
    size: number;
    lead: number;
    margin: number;
    nameSize: number;
    center: boolean;
    upper: boolean;
    /** RGB 0–1 for headings and the name. */
    accent: [number, number, number];
    gap: number;
}
export declare const STYLES: Record<Layout, Style>;
export declare function cvPdf(doc: CvDoc, layout: Layout): Promise<Blob>;
export declare function cvDocx(doc: CvDoc, layout: Layout): Promise<Blob>;

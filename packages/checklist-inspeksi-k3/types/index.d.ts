// Public types of @chalidade/checklist-inspeksi-k3. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Answer = 'ok' | 'no' | 'na' | '';
export interface Item {
    id: string;
    text: string;
    answer: Answer;
    note: string;
    /** JPEG data URL, already shrunk. */
    photo?: string;
}
export interface Report {
    title: string;
    place: string;
    inspector: string;
    date: string;
    items: Item[];
    signature?: string;
}
/** The report as an A4 PDF, with photos and signature. */
export declare function reportPdf(r: Report): Promise<Blob>;

export declare const TEMPLATES: () => {
    apd: {
        name: string;
        items: string[];
    };
    apar: {
        name: string;
        items: string[];
    };
    scaffold: {
        name: string;
        items: string[];
    };
    p3k: {
        name: string;
        items: string[];
    };
    listrik: {
        name: string;
        items: string[];
    };
    housekeeping: {
        name: string;
        items: string[];
    };
};
export type TemplateKey = keyof ReturnType<typeof TEMPLATES>;

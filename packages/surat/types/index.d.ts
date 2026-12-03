// Public types of @chalidade/surat. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Pair = [id: string, en: string];
export interface Field {
    key: string;
    label: Pair;
    kind?: 'text' | 'area' | 'date';
    placeholder?: string;
    /** Shown only for these values of the template's "variant" field. */
    optional?: boolean;
}
export type Block = {
    p: string;
} | {
    rows: [string, string][];
};
export interface Letter {
    place: string;
    /** yyyy-mm-dd */
    date: string;
    /** Recipient lines ("Yth. …"). */
    to: string[];
    subject?: string;
    title?: string;
    opening: string;
    blocks: Block[];
    closing: string;
    /** Text above the signature ("Hormat saya,"). */
    signOff: string;
    signer: string;
    /** Extra signature line under the name, e.g. "Pemberi Kuasa". */
    signerRole?: string;
}
export type Values = Record<string, string>;
export interface Template {
    id: string;
    name: Pair;
    fields: Field[];
    build: (v: Values) => Letter;
}
/** "Senin, 3 Maret 2025" */
export declare const dayDate: (iso: string) => string;
export declare const TEMPLATES: Template[];
export declare const formattedDate: (l: Letter) => string;
export declare const headerLine: (l: Letter) => string;

export declare function letterPdf(l: Letter): Promise<Blob>;
export declare function letterDocx(l: Letter): Promise<Blob>;

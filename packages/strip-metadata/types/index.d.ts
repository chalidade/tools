// Public types of @chalidade/strip-metadata. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Kind = 'pdf' | 'docx' | 'xlsx' | 'pptx';
export interface Field {
    label: readonly [string, string];
    value: string;
}
export interface Inspected {
    kind: Kind;
    fields: Field[];
    /** Parts that also carry personal data but are left alone (document comments, tracked changes). */
    notes: ('comments' | 'changes')[];
}
export declare function kindOf(file: File): Kind | null;
export declare function inspect(file: File): Promise<Inspected>;
export declare function strip(file: File): Promise<Blob>;

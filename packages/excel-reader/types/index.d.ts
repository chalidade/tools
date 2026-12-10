// Public types of @chalidade/excel-reader. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type DocKind = 'pdf' | 'docx' | 'xlsx' | 'pptx';
export declare const DOC_KINDS: readonly DocKind[];
/** A file the readers open (`kind`), an old binary Office file they can't (`legacy`), or null. */
export type Detected = {
    kind: DocKind;
} | {
    legacy: 'doc' | 'xls' | 'ppt';
} | null;
/** The `accept` list of a file picker for one format. */
export declare const ACCEPT: Record<DocKind, string>;
/** Sorts a file by its name and MIME type (a File, or anything with `name` and `type`). */
export declare function detectDocument(file: {
    name: string;
    type: string;
}): Detected;
/** One `accept` list for all four formats, `first` leading. */
export declare const acceptAll: (first?: DocKind) => string;

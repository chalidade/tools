// Public types of @chalidade/fill-pdf. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** True for a `.pdf` name or an `application/pdf` type. */
export declare function isPdfFile(file: File): boolean

/** The PDF needs a password to open. Unlock it first (e.g. with @chalidade/unlock-pdf). */
export declare class LockedPdfError extends Error {}

export type FieldKind = 'text' | 'check' | 'choice' | 'radio' | 'list';
export interface FormField {
    name: string;
    kind: FieldKind;
    /** 0-based page of the first widget, -1 if it could not be found. */
    page: number;
    options: string[];
    multiline: boolean;
    password: boolean;
    maxLength?: number;
    /** A dropdown that also accepts typed text. */
    editable: boolean;
    readOnly: boolean;
    /** Text/choice/radio value as a string, or a boolean for a checkbox. */
    value: string | boolean;
}
export type FormValues = Record<string, string | boolean>;
export interface FormInfo {
    fields: FormField[];
    pages: number;
    /** The file carries an XFA form (Adobe LiveCycle); only its AcroForm side can be filled here. */
    xfa: boolean;
}
export declare function readForm(file: File): Promise<FormInfo>;
/** Fields whose value differs from what the file had. */
export declare function changed(fields: FormField[], values: FormValues): FormField[];
/**
 * Writes the values into the document and saves it. `flatten` bakes the
 * answers into the page so they can no longer be edited. Returns the PDF and
 * the names of fields that could not take their value (e.g. a character the
 * form's font cannot draw).
 */
export declare function fillForm(file: File, info: FormInfo, values: FormValues, flatten: boolean): Promise<{
    blob: Blob;
    failed: string[];
}>;

// Public types of @chalidade/compress-office. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Level = 'light' | 'medium' | 'strong';
export declare const LEVELS: Record<Level, {
    maxSide: number;
    quality: number;
    colors: number;
}>;
export declare const OFFICE_ACCEPT = ".docx,.pptx,.xlsx,.odt,.odp,.ods,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
export declare class NotOfficeError extends Error {
}
export interface OfficeResult {
    blob: Blob;
    before: number;
    after: number;
    pictures: {
        found: number;
        shrunk: number;
    };
}
export declare function compressOffice(file: File, level: Level, onProgress: (stage: string) => void): Promise<OfficeResult>;

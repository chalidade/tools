// Public types of @chalidade/epub-to-pdf. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Book {
    title: string;
    chapters: string[];
}
export declare class NotEpubError extends Error {
}
export declare function readEpub(file: File, onProgress?: (done: number, total: number) => void): Promise<Book>;
export declare function readOdt(file: File): Promise<Book>;

// Public types of @chalidade/zip. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface ZipEntry {
    path: string;
    dir: boolean;
    size: number;
    date: Date;
}
/** Strips drive letters, leading slashes and ".." so an entry can never point outside its folder. */
export declare function safePath(p: string): string;
/** A File's path inside a dropped folder (webkitRelativePath), else its name. */
export declare const filePath: (f: File) => string;
/** Adds files under their paths; a repeated path gets " (2)" before the extension. */
export declare function uniquePaths(paths: string[]): string[];
export declare function createZip(files: File[], level: 'store' | 'normal' | 'max', onProgress?: (pct: number) => void): Promise<Blob>;

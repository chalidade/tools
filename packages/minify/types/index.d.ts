// Public types of @chalidade/minify. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Lang = 'html' | 'css' | 'js';
export type Mode = 'minify' | 'beautify';
/** A syntax error with the line it points at, when the library gives one. */
export declare class CodeError extends Error {
    readonly line?: number;
    readonly col?: number;
    constructor(message: string, line?: number, col?: number);
}

export declare function minifyJs(code: string): Promise<string>;

export declare function minifyCss(code: string): string;

export declare function minifyHtml(code: string): Promise<string>;

export declare function beautifyCode(lang: Lang, code: string, indent: number): string;

// Public types of @chalidade/markdown-to-pdf. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type PageKind = 'a4' | 'letter';
export type FontKind = 'sans' | 'serif';
export interface PageOptions {
    page: PageKind;
    marginMm: number;
    font: FontKind;
    breaks: boolean;
}
/** Page size in CSS px (96 dpi). */
export declare const PAGE_PX: Record<PageKind, [number, number]>;
export declare function renderMarkdown(source: string, breaks: boolean): Promise<string>;
/**
 * An HTML file or snippet → the same sanitized page body. Inline styles are kept
 * (minus url()), <style> sheets are not: they would restyle this whole site.
 */
export declare function renderHtml(source: string): Promise<string>;
/** The page shell (inline size and margins) around already-sanitized HTML. */
export declare function pageHtml(html: string, o: PageOptions): string;
/** Styles for the page shell that pageHtml returns. */
export declare const PAGE_CSS: string;

export interface DocxOptions {
    page: 'a4' | 'letter';
    /** Page margin in millimetres. */
    marginMm: number;
    font: 'sans' | 'serif';
    /** Single newlines become line breaks (right for plain text). */
    breaks: boolean;
}
export declare function markdownToDocx(source: string, opts: DocxOptions): Promise<Blob>;

// Public types of @chalidade/playground. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Project {
    id: string;
    createdAt: number;
    name: string;
    html: string;
    css: string;
    js: string;
}
export declare const STARTER: {
    html: string;
    css: string;
    js: string;
};
/** The same example in English (the element opens in the visitor's language). */
export declare const STARTER_EN: {
    html: string;
    css: string;
    js: string;
};
/** The example for a language: English for 'en', Indonesian otherwise. */
export declare const starterFor: (lang: string) => {
    html: string;
    css: string;
    js: string;
};
/** The preview page: the hook first, then the visitor's code. */
export declare function previewDoc(p: Pick<Project, 'html' | 'css' | 'js'>, token: string): string;
/** A standalone file for download (no hook). */
export declare function singleHtml(p: Pick<Project, 'html' | 'css' | 'js' | 'name'>): string;
export declare function zipIndex(p: Pick<Project, 'name'>): string;

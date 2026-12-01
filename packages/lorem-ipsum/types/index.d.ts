// Public types of @chalidade/lorem-ipsum. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Unit = 'paragraphs' | 'sentences' | 'words';
export type Lang = 'latin' | 'id';
export declare function lorem({ unit, count, lang, classic, seed }: {
    unit: Unit;
    count: number;
    lang: Lang;
    classic: boolean;
    seed: number;
}): string[];

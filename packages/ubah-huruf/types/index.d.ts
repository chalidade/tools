// Public types of @chalidade/ubah-huruf. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Action = 'upper' | 'lower' | 'title' | 'sentence' | 'collapse-spaces' | 'remove-blank-lines' | 'join-lines';
export declare const ACTIONS: {
    id: Action;
    label: readonly [string, string];
    sample: string;
}[];
export declare function titleCase(s: string): string;
/** Capitalise the first letter of each sentence; everything else lowercase. */
export declare function sentenceCase(s: string): string;
export declare function apply(action: Action, text: string): string;

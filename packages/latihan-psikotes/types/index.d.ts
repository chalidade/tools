// Public types of @chalidade/latihan-psikotes. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type SubtestId = 'deret-angka' | 'deret-huruf' | 'sinonim' | 'antonim' | 'analogi' | 'silogisme' | 'hitung' | 'pola';
export interface Figure {
    /** Shape drawn in each frame. */
    shape: 'arrow' | 'flag' | 'ell';
    /** Degrees. */
    rotation: number;
    dots: number;
}
export interface Question {
    prompt: string;
    /** For the figure subtest: the frames shown in the question, and each option as a figure. */
    frames?: Figure[];
    figures?: Figure[];
    options: string[];
    answer: number;
    why: string;
}
export declare const SUBTESTS: {
    id: SubtestId;
    name: readonly [string, string];
}[];
/** `n` fresh questions for one subtest. */
export declare function makeQuestions(id: SubtestId, n: number): Question[];

/** Language of the generated questions: 'id' or 'en'. Default: the visitor's browser language. */
export declare function setLanguage(lang: 'id' | 'en'): void;

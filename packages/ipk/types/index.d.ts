// Public types of @chalidade/ipk. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export { parseNumber as num } from '@/tools/persen/percent';
export type ScaleId = 'ab' | 'plus';
/** Grade → points. `ab` is the common Indonesian A/AB/B/BC scale, `plus` the A/A-/B+ scale. */
export declare const SCALES: Record<ScaleId, [string, number][]>;
export interface Course {
    id: number;
    name: string;
    sks: string;
    grade: string;
}
export interface Semester {
    id: number;
    courses: Course[];
}
export declare const points: (scale: ScaleId, grade: string) => number | undefined;
export interface Tally {
    sks: number;
    points: number;
}
export declare function tally(scale: ScaleId, courses: Course[], parse: (s: string) => number): Tally;
export declare const gpa: (t: Tally) => number | null;
/**
 * Average points needed over `remaining` more credits to reach `target` overall.
 * `need` is clamped to nothing: callers compare with 0 (already reached) and
 * the top grade (out of reach).
 */
export declare function neededAverage(done: Tally, remaining: number, target: number): number | null;
export interface Subject {
    id: number;
    name: string;
    score: string;
    weight: string;
}
/** Weighted average of report-card scores (weight defaults to 1 when blank). */
export declare function reportAverage(subjects: Subject[], parse: (s: string) => number): number | null;

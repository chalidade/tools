// Public types of @chalidade/bmi. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type StandardId = 'asia' | 'kemenkes' | 'who';
export interface Band {
    upTo: number;
    label: [string, string];
    tone: 'low' | 'ok' | 'warn' | 'high';
}
export declare const STANDARDS: Record<StandardId, {
    name: [string, string];
    bands: Band[];
    normal: [number, number];
}>;
export declare const ACTIVITY: {
    id: string;
    factor: number;
    label: [string, string];
}[];

export declare function bmi(kg: number, cm: number): number;
export declare function classify(value: number, std: StandardId): Band;
/** Healthy weight range (kg) for the standard's normal BMI band; the top is just under the cut-off. */
export declare function idealRange(cm: number, std: StandardId): [number, number];
/** Mifflin-St Jeor basal metabolic rate, kcal/day. */
export declare function bmr(kg: number, cm: number, age: number, male: boolean): number;

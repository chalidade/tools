// Public types of @chalidade/hiradc-jsa-builder. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Level = 'low' | 'medium' | 'high' | 'extreme';
export declare function level(score: number): Level;
export declare const LEVEL_COLOR: Record<Level, string>;
export declare const levelName: (l: Level) => string;
export declare const LIKELIHOOD: () => string[];
export declare const SEVERITY: () => string[];
/** Hierarchy of controls, most effective first. */
export declare const CONTROLS: () => readonly [readonly ["elim", string], readonly ["subst", string], readonly ["eng", string], readonly ["admin", string], readonly ["ppe", string]];
export type ControlKey = 'elim' | 'subst' | 'eng' | 'admin' | 'ppe';
export interface RiskRow {
    id: string;
    step: string;
    hazard: string;
    consequence: string;
    l: number;
    s: number;
    controls: Record<ControlKey, string>;
    l2: number;
    s2: number;
    pic: string;
}

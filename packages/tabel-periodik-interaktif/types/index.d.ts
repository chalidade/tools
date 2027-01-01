// Public types of @chalidade/tabel-periodik-interaktif. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type ElementCategory = 'alkali' | 'alkaline' | 'transition' | 'post' | 'metalloid' | 'nonmetal' | 'halogen' | 'noble' | 'lanthanide' | 'actinide';
export interface Element {
    /** Atomic number. */
    z: number;
    symbol: string;
    /** [Indonesian, English] */
    name: [string, string];
    mass: number;
    /** Column 1–18. */
    x: number;
    /** Row 1–7; 9 and 10 are the lanthanides and actinides. */
    y: number;
    category: ElementCategory;
    config: string;
    /** Electrons per shell. */
    shells: number[];
}
export declare const elements: Element[];
export declare const bySymbol: Map<string, Element>;

/** Period 1–7 (the two rows below the table belong to 6 and 7). */
export declare const periodOf: (e: Element) => number;
/** IUPAC group 1–18; 3 for lanthanides and actinides. */
export declare const groupOf: (e: Element) => number;
/** The older A/B name of a group: 17 → "VIIA". */
export declare const groupName: (group: number) => string;
export declare const blockOf: (e: Element) => "s" | "p" | "d" | "f";
/** Electrons in the outermost shell. */
export declare const outerElectrons: (e: Element) => number;
/** True when `mass` is the mass number of the longest-lived isotope, because there is no standard atomic weight. */
export declare const isMassNumber: (e: Element) => boolean;
/** By symbol or atomic number, else the first whose Indonesian or English name starts with `q`. */
export declare function findElement(q: string): Element | undefined;

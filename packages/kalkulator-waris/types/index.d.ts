// Public types of @chalidade/kalkulator-waris. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Heir = 'husband' | 'wife' | 'son' | 'daughter' | 'sonsSon' | 'sonsDaughter' | 'father' | 'mother' | 'grandfather' | 'grandmotherF' | 'grandmotherM' | 'fullBrother' | 'fullSister' | 'paternalBrother' | 'paternalSister' | 'maternalBrother' | 'maternalSister' | 'fullNephew' | 'paternalNephew' | 'fullUncle' | 'paternalUncle' | 'fullCousin' | 'paternalCousin';
export type Heirs = Partial<Record<Heir, number>>;
export interface Frac {
    n: number;
    d: number;
}
export declare const frac: (n: number, d?: number) => Frac;
export declare const value: (f: Frac) => number;
export type Basis = 
/** A fixed share (fard). */
'fard'
/** Residuary only. */
 | 'asabah'
/** Father/grandfather with only female descendants: 1/6 plus the residue. */
 | 'fard+asabah';
export interface Share {
    heir: Heir;
    count: number;
    basis: Basis;
    /** The share before 'aul/radd, e.g. "1/8"; for residuaries "sisa" (the UI words it). */
    fard?: Frac;
    /** Final share of the whole estate for the group. */
    total: Frac;
    /** Final share per person. */
    each: Frac;
    /** Why this share, as a rule id the UI turns into words. */
    rule: Rule;
}
export type Rule = 'spouse-no-child' | 'spouse-child' | 'father-son' | 'father-daughter' | 'mother-third' | 'mother-sixth' | 'mother-umariyya' | 'grandmother' | 'daughter-one' | 'daughters-two' | 'sons' | 'granddaughter-takmila' | 'with-brother' | 'with-daughter' | 'sister-one' | 'sisters-two' | 'paternal-sister-takmila' | 'maternal-one' | 'maternal-many' | 'musytarakah' | 'residuary';
export interface Blocked {
    heir: Heir;
    count: number;
    by: Heir[];
}
export interface FaraidResult {
    shares: Share[];
    blocked: Blocked[];
    /** Fixed shares added up to more than 1 and were scaled down; the original base and the raised one. */
    aul: {
        from: number;
        to: number;
    } | null;
    /** Left over with no residuary, returned to the fixed heirs. */
    radd: 'heirs' | 'spouse' | null;
    /** Share nobody inherits (no heirs at all). */
    treasury: Frac;
    /** Asal masalah: common denominator of the group shares. */
    base: number;
    /** Tashih: common denominator of the per-person shares. */
    baseEach: number;
}
/** Upper limit per heir: one husband, up to four wives, one of each parent/grandparent. */
export declare const MAX: Partial<Record<Heir, number>>;
export declare function faraid(input: Heirs, deceased: 'male' | 'female'): FaraidResult;
/** The estate left to divide: after funeral costs and debts, then bequests capped at a third. */
export declare function netEstate(estate: number, funeral: number, debts: number, bequest: number): {
    afterDebts: number;
    bequest: number;
    bequestCapped: boolean;
    net: number;
};

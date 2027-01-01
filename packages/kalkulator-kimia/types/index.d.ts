// Public types of @chalidade/kalkulator-kimia. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** The formula could not be read; `message` is the part at fault. */
export declare class FormulaError extends Error {
}
/** Atom counts: "Ca(OH)2" → Ca 1, O 2, H 2. */
export declare function atoms(formula: string): Map<string, number>;
/** Molar mass in g/mol, with each element's share. */
export declare function molarMass(formula: string): {
    mass: number;
    parts: {
        el: string;
        n: number;
        mass: number;
    }[];
};
export declare const AVOGADRO = 6.02214076e+23;
/**
 * pH at 25 °C of a solution of `c` mol/L. Strong: full dissociation of `n`
 * H⁺/OH⁻, plus what water itself gives (so 10⁻⁸ M acid stays below 7); weak:
 * K = x²/(C − x) with `k` as Ka or Kb.
 */
export declare function ph(kind: 'strong-acid' | 'strong-base' | 'weak-acid' | 'weak-base', c: number, n?: number, k?: number): number;

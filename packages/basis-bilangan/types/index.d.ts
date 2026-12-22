// Public types of @chalidade/basis-bilangan. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const PREFIX_BASE: Record<string, number>;
/** Parse text in `base` (2–36). A 0x/0b/0o prefix, spaces, "_" and a leading "-" are accepted. */
export declare function parseBase(text: string, base: number): bigint;
export declare function toBase(n: bigint, base: number): string;
/** Groups digits from the right: 4 for binary, 2 for hex (bytes), 3 for decimal. */
export declare function group(s: string, size: number): string;
export declare const WIDTHS: readonly [8, 16, 32, 64];
export interface Twos {
    bits: number;
    min: bigint;
    max: bigint;
    fits: boolean;
    /** The value as unsigned bits, when it fits in the signed range. */
    unsigned: bigint;
    /** The same bit pattern read as unsigned / as signed. */
    asSigned: bigint;
}
/** Two's complement view of `n` in `bits` bits. `n` is the number typed (signed). */
export declare function twos(n: bigint, bits: number): Twos;

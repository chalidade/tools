// Public types of @chalidade/tabel-tekanan-freon. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const T_MIN = -40;
export declare const T_MAX = 65;
export declare const PRESSURES: Record<string, [number, number][]>;

export declare const ATM = 1.01325;
export declare const PSI_PER_BAR = 14.5038;
export type Unit = 'psig' | 'barg' | 'kpa';
/** bar absolute → the unit, gauge units relative to sea-level atmosphere. */
export declare const fromAbs: (bar: number, u: Unit) => number;
export declare const toAbs: (v: number, u: Unit) => number;
/** Saturation pressure (bar abs) at t °C by linear interpolation; side 0 = bubble (liquid), 1 = dew (vapour). */
export declare function pressureAt(gas: string, t: number, side: 0 | 1): number | null;
/** Saturation temperature (°C) at p bar abs; null outside the table. */
export declare function tempAt(gas: string, p: number, side: 0 | 1): number | null;
export declare const GASES: {
    key: string;
    note: [string, string];
}[];

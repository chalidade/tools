// Public types of @chalidade/kalkulator-kubikasi-kayu. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** m³ of one piece: thickness and width in cm, length in m. */
export declare const pieceM3: (thickness: number, width: number, length: number) => number;
export interface TimberRow {
    /** cm */
    thickness: number;
    /** cm */
    width: number;
    /** m */
    length: number;
    /** Whole pieces; a fraction is rounded down. */
    count: number;
}
/** Volume of a list in m³, with waste (percent) and the cost at a price per m³. */
export declare function timberTotal(rows: TimberRow[], wastePercent?: number, pricePerM3?: number): {
    volumes: number[];
    net: number;
    gross: number;
    cost: number;
};

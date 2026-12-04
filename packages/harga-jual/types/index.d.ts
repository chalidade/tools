// Public types of @chalidade/harga-jual. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export type Unit = 'pct' | 'rp';
export interface Adj {
    value: number;
    unit: Unit;
}
export type Target = 'margin' | 'markup' | 'manual';
export interface Costs {
    /** Cost of the whole batch, rupiah. */
    materials: number;
    packaging: number;
    labor: number;
    other: number;
    /** Units made from that batch. */
    quantity: number;
}
export interface Inputs {
    costs: Costs;
    target: Target;
    /** Percent when target is margin or markup. */
    targetPercent: number;
    /** Listed price when target is manual. */
    manualPrice: number;
    /** Round the listed price up to a multiple of this (1 = none). */
    rounding: number;
    admin: Adj;
    service: Adj;
    tax: Adj;
    /** Discount off the listed price. */
    discount: Adj;
    /** Fixed costs to recover (rent, equipment), rupiah, optional. */
    fixed: number;
}
export interface Result {
    ok: boolean;
    /** Why it cannot be solved (percent cuts eat the whole price). */
    problem?: 'quantity' | 'percent';
    hpp: number;
    /** Price shown to the buyer, before the discount. */
    listPrice: number;
    /** What the buyer pays after the discount. */
    sellPrice: number;
    fees: number;
    /** Money kept per unit after fees and tax, before HPP. */
    net: number;
    profit: number;
    /** profit / sell price, percent. */
    margin: number;
    /** profit / HPP, percent. */
    markup: number;
    /** Units whose profit covers the fixed costs; 0 when there are none, Infinity when profit <= 0. */
    breakEven: number;
}
export declare function hppPerUnit(c: Costs): number;
/** What happens at a given listed price. */
export declare function evaluate(i: Inputs, listPrice: number): Result;
/** Listed price that reaches the target margin or markup, or the manual price. */
export declare function solve(i: Inputs): Result;

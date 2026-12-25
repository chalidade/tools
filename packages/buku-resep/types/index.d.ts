// Public types of @chalidade/buku-resep. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Ingredient {
    /** Original line, shown when there is no amount to scale. */
    raw: string;
    qty: number | null;
    /** Canonical unit ('' when counted by piece). */
    unit: string;
    /** The unit as written ("tbsp", "cloves"), shown instead of the canonical one unless it is metric. */
    word?: string;
    name: string;
}
export declare function parseIngredient(line: string): Ingredient;
export declare const parseIngredients: (text: string) => Ingredient[];
/** 1.5 → "1½", 0.3333 → "⅓", 2.04 → "2", 12.34 → "12,3" style per locale decimals. */
export declare function formatQty(n: number, decimal?: string): string;
export declare function scaleIngredient(ing: Ingredient, factor: number, decimal?: string): string;
export interface Timer {
    label: string;
    seconds: number;
}
/** "rebus 10 menit", "panggang 1,5 jam", "bake 20-25 minutes" → timers (upper bound). */
export declare function detectTimers(step: string): Timer[];
export interface Line {
    key: string;
    qty: number | null;
    unit: string;
    word?: string;
    name: string;
}
/** Sums the same ingredient across recipes (g+kg, ml+l combine); keeps others apart. */
export declare function mergeShopping(items: {
    ing: Ingredient;
    factor: number;
}[]): Line[];
export declare function shoppingText(lines: Line[], title: string, decimal?: string): string;

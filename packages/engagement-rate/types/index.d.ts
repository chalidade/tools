// Public types of @chalidade/engagement-rate. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const RATES_CHECKED = "2026-12-11";
export interface Metrics {
    followers: number;
    likes: number;
    comments: number;
    shares: number;
    saves: number;
    /** Reach or views per post; 0 when unknown. */
    reach: number;
}
export declare const interactions: (m: Metrics) => number;
export declare const erFollowers: (m: Metrics) => number;
export declare const erReach: (m: Metrics) => number;
export interface Tier {
    id: 'nano' | 'micro' | 'mid' | 'macro' | 'mega';
    name: string;
    min: number;
    /** Typical engagement rate by followers for this tier (median-ish), used to compare. */
    typicalEr: number;
    /** Price per 1,000 followers for one feed post: [low, high] in IDR and USD. */
    idr: [number, number];
    usd: [number, number];
}
export declare const TIERS: Tier[];
export declare const tierOf: (followers: number) => Tier | null;
export type Format = 'feed' | 'reels' | 'story' | 'tiktok';
/** How formats are usually priced against one feed post. */
export declare const FORMAT_FACTOR: Record<Format, number>;
/**
 * price = followers / 1000 × base per tier × format × ER adjustment, where the
 * ER adjustment is the account's ER over the tier's typical ER, kept to
 * 0.5–2 so one viral post doesn't run away with it.
 */
export declare function estimate(m: Metrics, format: Format, currency: 'idr' | 'usd'): {
    tier: Tier;
    adj: number;
    low: number;
    high: number;
} | null;
/** How an ER compares with its tier. */
export declare function erLabel(er: number, tier: Tier | null): 'low' | 'average' | 'good' | 'high';

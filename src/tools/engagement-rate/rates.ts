// Engagement rate formulas and a rough endorsement-rate estimate.
//
// The rate is a starting point for a conversation, nothing more: real prices
// depend on niche, audience location, usage rights and exclusivity. Base
// prices per 1,000 followers per tier come from public Indonesian and global
// influencer rate surveys (2024–2026), as broad ranges. Checked 2026-12-11.

export const RATES_CHECKED = '2026-12-11'

export interface Metrics {
  followers: number
  likes: number
  comments: number
  shares: number
  saves: number
  /** Reach or views per post; 0 when unknown. */
  reach: number
}

export const interactions = (m: Metrics) => m.likes + m.comments + m.shares + m.saves
export const erFollowers = (m: Metrics) => (m.followers ? interactions(m) / m.followers : 0)
export const erReach = (m: Metrics) => (m.reach ? interactions(m) / m.reach : 0)

export interface Tier {
  id: 'nano' | 'micro' | 'mid' | 'macro' | 'mega'
  name: string
  min: number
  /** Typical engagement rate by followers for this tier (median-ish), used to compare. */
  typicalEr: number
  /** Price per 1,000 followers for one feed post: [low, high] in IDR and USD. */
  idr: [number, number]
  usd: [number, number]
}

export const TIERS: Tier[] = [
  { id: 'nano', name: 'Nano', min: 1_000, typicalEr: 0.04, idr: [40_000, 120_000], usd: [5, 15] },
  { id: 'micro', name: 'Micro', min: 10_000, typicalEr: 0.025, idr: [25_000, 80_000], usd: [4, 12] },
  { id: 'mid', name: 'Mid-tier', min: 100_000, typicalEr: 0.018, idr: [18_000, 60_000], usd: [3, 10] },
  { id: 'macro', name: 'Macro', min: 500_000, typicalEr: 0.013, idr: [12_000, 40_000], usd: [2.5, 8] },
  { id: 'mega', name: 'Mega', min: 1_000_000, typicalEr: 0.01, idr: [8_000, 30_000], usd: [2, 6] },
]

export const tierOf = (followers: number) => [...TIERS].reverse().find((t) => followers >= t.min) ?? null

export type Format = 'feed' | 'reels' | 'story' | 'tiktok'
/** How formats are usually priced against one feed post. */
export const FORMAT_FACTOR: Record<Format, number> = { feed: 1, reels: 1.5, story: 0.4, tiktok: 1.3 }

/**
 * price = followers / 1000 × base per tier × format × ER adjustment, where the
 * ER adjustment is the account's ER over the tier's typical ER, kept to
 * 0.5–2 so one viral post doesn't run away with it.
 */
export function estimate(m: Metrics, format: Format, currency: 'idr' | 'usd') {
  const tier = tierOf(m.followers)
  if (!tier) return null
  const er = erFollowers(m)
  const adj = Math.min(2, Math.max(0.5, er / tier.typicalEr || 0.5))
  const [lo, hi] = tier[currency]
  const k = (m.followers / 1000) * FORMAT_FACTOR[format] * adj
  return { tier, adj, low: lo * k, high: hi * k }
}

/** How an ER compares with its tier. */
export function erLabel(er: number, tier: Tier | null): 'low' | 'average' | 'good' | 'high' {
  const ref = tier?.typicalEr ?? 0.02
  if (er < ref * 0.5) return 'low'
  if (er < ref * 1.2) return 'average'
  if (er < ref * 2) return 'good'
  return 'high'
}

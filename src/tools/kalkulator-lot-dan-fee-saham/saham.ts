// Indonesian stock trades: 1 lot = 100 shares; buy and sell fees as a
// percentage of the trade value (the sell fee usually includes the 0.1%
// final income tax); IDX price ticks (fraksi harga).

export const LOT = 100

/** IDX tick size for a price. */
export function tick(price: number) {
  if (price < 200) return 1
  if (price < 500) return 2
  if (price < 2000) return 5
  if (price < 5000) return 10
  return 25
}

/** Rounds up to the next valid price (a target you can actually queue at). */
export function ceilToTick(price: number) {
  const t = tick(price)
  return Math.ceil(price / t - 1e-9) * t
}

export interface Trade {
  lots: number
  buy: number
  sell: number
  feeBuy: number
  feeSell: number
}

export function trade(x: Trade) {
  const shares = x.lots * LOT
  const buyValue = shares * x.buy
  const buyFee = (buyValue * x.feeBuy) / 100
  const cost = buyValue + buyFee
  const sellValue = shares * x.sell
  const sellFee = (sellValue * x.feeSell) / 100
  const proceeds = sellValue - sellFee
  const profit = proceeds - cost
  // Break-even sell price: proceeds = cost.
  const bep = shares > 0 ? cost / (shares * (1 - x.feeSell / 100)) : 0
  return { shares, buyValue, buyFee, cost, sellValue, sellFee, proceeds, profit, pct: cost > 0 ? (profit / cost) * 100 : 0, bep }
}

/** Sell price needed for a net profit of `pct` percent of the cost. */
export function priceForReturn(x: Omit<Trade, 'sell'>, pct: number) {
  const shares = x.lots * LOT
  if (!shares) return 0
  const cost = shares * x.buy * (1 + x.feeBuy / 100)
  return (cost * (1 + pct / 100)) / (shares * (1 - x.feeSell / 100))
}

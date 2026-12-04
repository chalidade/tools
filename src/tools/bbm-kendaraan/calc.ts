import { BOBOT, STNK_NEW, SWDKLLJ, TNKB_NEW, type VehicleKind } from './rates'

export interface Trip {
  litres: number
  cost: number
  perPerson: number
  perKm: number
}

/** Fuel for `km` (doubled when `roundTrip`) at `kmPerL`, split between `people`. */
export function tripCost(km: number, kmPerL: number, price: number, people: number, roundTrip: boolean, extra = 0): Trip | null {
  if (!(km > 0) || !(kmPerL > 0) || !(price >= 0)) return null
  const dist = roundTrip ? km * 2 : km
  const litres = dist / kmPerL
  const cost = litres * price + extra
  const n = Math.max(1, Math.round(people) || 1)
  return { litres, cost, perPerson: cost / n, perKm: cost / dist }
}

export interface Tax {
  base: number
  pkb: number
  opsen: number
  swdkllj: number
  yearly: number
  fiveYear: number
  rate: number
}

/** Yearly STNK tax estimate. `order` is the ownership order (1 = first vehicle under that name/address). */
export function vehicleTax(njkb: number, kind: VehicleKind, order: number, rates: number[], opsenPct: number): Tax | null {
  if (!(njkb > 0) || rates.length === 0) return null
  const rate = rates[Math.min(Math.max(1, Math.round(order)), rates.length) - 1]
  const base = njkb * BOBOT[kind]
  const pkb = (base * rate) / 100
  const opsen = (pkb * opsenPct) / 100
  const swdkllj = SWDKLLJ[kind]
  const yearly = pkb + opsen + swdkllj
  return { base, pkb, opsen, swdkllj, yearly, fiveYear: yearly + STNK_NEW[kind] + TNKB_NEW[kind], rate }
}

// Costs of buying and selling a house in Indonesia. Every rate is an input
// because regions and years differ; the defaults follow the national rules:
// BPHTB 5% of (NPOP − NPOPTKP), seller's final income tax 2.5% (1% for
// simple houses), PPAT fee at most 1%, land office registration fee
// (land value / 1000 + Rp50.000), and VAT on a new house from a developer,
// with the government-borne part (PPN DTP) on the first Rp2 billion of a
// house priced up to Rp5 billion.

export type Payer = 'pembeli' | 'penjual' | 'bagi'

export interface Input {
  price: number
  njop: number
  npoptkp: number
  bphtbPct: number
  pphPct: number
  developer: boolean
  ppnPct: number
  ppnDtp: boolean
  ppatPct: number
  ppatPayer: Payer
  /** Land part of the NJOP for the registration fee (0 = use NJOP). */
  landValue: number
  checkFee: number
  agentPct: number
  agentPayer: Payer
  other: number
}

export const DTP_CAP = 2_000_000_000
export const DTP_MAX_PRICE = 5_000_000_000

export function costs(i: Input) {
  const npop = Math.max(i.price, i.njop)
  const bphtb = Math.max(0, npop - i.npoptkp) * (i.bphtbPct / 100)
  const pph = i.developer ? 0 : i.price * (i.pphPct / 100)
  const ppnFull = i.developer ? i.price * (i.ppnPct / 100) : 0
  const dtpBase = i.developer && i.ppnDtp && i.price <= DTP_MAX_PRICE ? Math.min(i.price, DTP_CAP) : 0
  const ppn = ppnFull - dtpBase * (i.ppnPct / 100)
  const ppat = i.price * (i.ppatPct / 100)
  const pnbp = (i.landValue || i.njop || i.price) / 1000 + 50_000
  const agent = i.price * (i.agentPct / 100)
  const share = (v: number, p: Payer) => ({ buyer: p === 'pembeli' ? v : p === 'bagi' ? v / 2 : 0, seller: p === 'penjual' ? v : p === 'bagi' ? v / 2 : 0 })
  const ppatS = share(ppat, i.ppatPayer)
  const agentS = share(agent, i.agentPayer)
  const buyerItems = [
    { key: 'bphtb', amount: bphtb },
    { key: 'ppn', amount: ppn },
    { key: 'ppat', amount: ppatS.buyer },
    { key: 'pnbp', amount: pnbp },
    { key: 'check', amount: i.checkFee },
    { key: 'agent', amount: agentS.buyer },
    { key: 'other', amount: i.other },
  ]
  const sellerItems = [
    { key: 'pph', amount: pph },
    { key: 'ppat', amount: ppatS.seller },
    { key: 'agent', amount: agentS.seller },
  ]
  const buyer = buyerItems.reduce((a, x) => a + x.amount, 0)
  const seller = sellerItems.reduce((a, x) => a + x.amount, 0)
  return { npop, bphtb, pph, ppn, ppnSaved: ppnFull - ppn, ppat, pnbp, agent, buyerItems, sellerItems, buyer, seller, buyerTotal: i.price + buyer, sellerNet: i.price - seller }
}

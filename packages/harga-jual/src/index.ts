// The headless API. The source lives with the site (src/tools/harga-jual/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  hppPerUnit,
  evaluate,
  solve,
  type Unit,
  type Adj,
  type Target,
  type Costs,
  type Inputs,
  type Result,
} from '@/tools/harga-jual/calc'

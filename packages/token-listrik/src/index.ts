// The headless API. The source lives with the site (src/tools/token-listrik/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  TARIF_AS_OF,
  TARIF_SOURCE,
  GOLONGAN,
  DEFAULT_PPJ,
  PPN_RATE,
  type Golongan,
} from '@/tools/token-listrik/tarif'
export {
  tokenKwh,
  daysLeft,
  type TokenInput,
  type TokenResult,
} from '@/tools/token-listrik/token'

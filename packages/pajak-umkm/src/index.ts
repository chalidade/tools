// The headless API. The source lives with the site (src/tools/pajak-umkm/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  TAX_AS_OF,
  VAT_PRESETS,
  UMKM_RATE,
  UMKM_CEILING,
  UMKM_FREE_INDIVIDUAL,
  addVat,
  splitVat,
  umkmYear,
  type Payer,
  type MonthTax,
} from '@/tools/pajak-umkm/tax'

// The headless API. The source lives with the site (src/tools/konversi-koordinat-utm-lat-long/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  zoneOf,
  centralMeridian,
  bandOf,
  toUtm,
  fromUtm,
  parseAngle,
  toDms,
  type Utm,
} from '@/tools/konversi-koordinat-utm-lat-long/utm'
export {
  convertLine,
} from '@/tools/konversi-koordinat-utm-lat-long/batch'

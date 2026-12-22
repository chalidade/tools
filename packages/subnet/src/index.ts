// The headless API. The source lives with the site (src/tools/subnet/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  parseV4,
  v4,
  prefixFromMask,
  parseCidr4,
  info4,
  split4,
  parseV6,
  expandV6,
  compressV6,
  parseCidr6,
  info6,
  type V4Info,
  type V6Info,
} from '@/tools/subnet/ip'

// The headless API. The source lives with the site (src/tools/engagement-rate/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  RATES_CHECKED,
  interactions,
  erFollowers,
  erReach,
  TIERS,
  tierOf,
  FORMAT_FACTOR,
  estimate,
  erLabel,
  type Metrics,
  type Tier,
  type Format,
} from '@/tools/engagement-rate/rates'

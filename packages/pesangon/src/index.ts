// The headless API. The source lives with the site (src/tools/pesangon/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  RULES_AS_OF,
  RULES_SINCE,
  RULES_SOURCE,
  PESANGON_TABLE,
  UPMK_TABLE,
  LEAVE_DIVISOR,
  REASONS,
  type Reason,
} from '@/tools/pesangon/rules'
export {
  wholeYears,
  pesangonMonths,
  upmkMonths,
  severance,
  type Severance,
} from '@/tools/pesangon/calc'

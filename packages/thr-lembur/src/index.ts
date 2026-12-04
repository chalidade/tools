// The headless API. The source lives with the site (src/tools/thr-lembur/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  RULES_AS_OF,
  RULES_SOURCE,
  HOURLY_DIVISOR,
  THR_MIN_MONTHS,
  THR_FULL_MONTHS,
  tiers,
  MAX_OVERTIME_PER_DAY,
  MAX_OVERTIME_PER_WEEK,
  type Tier,
  type DayType,
} from '@/tools/thr-lembur/rules'
export {
  thr,
  hourlyWage,
  overtimeDay,
  type ThrResult,
  type Step,
} from '@/tools/thr-lembur/calc'

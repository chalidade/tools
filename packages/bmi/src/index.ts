// The headless API. The source lives with the site (src/tools/bmi/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  STANDARDS,
  ACTIVITY,
  type StandardId,
  type Band,
} from '@/tools/bmi/data'
export {
  bmi,
  classify,
  idealRange,
  bmr,
} from '@/tools/bmi/bmi'

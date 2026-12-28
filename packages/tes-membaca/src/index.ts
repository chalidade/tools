// The headless API. The source lives with the site (src/tools/tes-membaca/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  countWords,
  wpm,
  effectiveWpm,
  band,
  tooFast,
  type Band,
} from '@/tools/tes-membaca/reading'
export {
  PASSAGES,
  type Level,
  type Question,
  type Passage,
} from '@/tools/tes-membaca/passages'

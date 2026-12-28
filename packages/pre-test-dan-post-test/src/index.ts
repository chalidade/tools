// The headless API. The source lives with the site (src/tools/pre-test-dan-post-test/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  parseScores,
  nGain,
  gainBand,
  evaluate,
  type Scores,
  type Evaluation,
} from '@/tools/pre-test-dan-post-test/gain'

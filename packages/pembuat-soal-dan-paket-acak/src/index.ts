// The headless API. The source lives with the site (src/tools/pembuat-soal-dan-paket-acak/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  parseBank,
  rng,
  hash,
  makePackage,
  LETTERS,
  type Question,
} from '@/tools/pembuat-soal-dan-paket-acak/bank'

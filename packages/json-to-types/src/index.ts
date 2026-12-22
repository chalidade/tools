// The headless API. The source lives with the site (src/tools/json-to-types/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  infer,
  merge,
  pascal,
  generate,
  type T,
  type Field,
  type Lang,
  type Opts,
} from '@/tools/json-to-types/gen'

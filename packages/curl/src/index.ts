// The headless API. The source lives with the site (src/tools/curl/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  tokenize,
  parseCurl,
  toCurl,
  toFetch,
  toAxios,
  toPython,
  toGo,
  toPhp,
  TARGETS,
  type Req,
  type Target,
} from '@/tools/curl/curl'

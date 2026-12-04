// The headless API. The source lives with the site (src/tools/minify/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  CodeError,
  type Lang,
  type Mode,
} from '@/tools/minify/errors'
export {
  minifyJs,
} from '@/tools/minify/js'
export {
  minifyCss,
} from '@/tools/minify/css'
export {
  minifyHtml,
} from '@/tools/minify/html'
export {
  beautifyCode,
} from '@/tools/minify/beautify'

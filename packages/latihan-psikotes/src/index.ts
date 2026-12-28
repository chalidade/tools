// The headless API. The source lives with the site (src/tools/latihan-psikotes/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  SUBTESTS,
  makeQuestions,
  type SubtestId,
  type Figure,
  type Question,
} from '@/tools/latihan-psikotes/questions'

import { setLang, type Lang } from '@/lib/i18n'
/** Language of the generated questions: 'id' or 'en'. Default: the visitor's browser language. */
export const setLanguage = (lang: Lang) => setLang(lang, { page: false })

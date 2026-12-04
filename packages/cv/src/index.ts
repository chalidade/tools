// The headless API. The source lives with the site (src/tools/cv/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  SECTION_IDS,
  LAYOUTS,
  emptyExp,
  emptyEdu,
  HEADINGS,
  sampleCv,
  parseCv,
  skillList,
  buildDoc,
  cvFileName,
  type CvLang,
  type Layout,
  type SectionId,
  type Exp,
  type Edu,
  type CvData,
  type DocBlock,
  type CvDoc,
} from '@/tools/cv/model'
export {
  STYLES,
  cvPdf,
  cvDocx,
} from '@/tools/cv/export'

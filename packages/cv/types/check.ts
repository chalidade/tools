// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.CvLang, Source.CvLang>>()
assert<Same<Public.Layout, Source.Layout>>()
assert<Same<Public.SectionId, Source.SectionId>>()
assert<Same<typeof Public.SECTION_IDS, typeof Source.SECTION_IDS>>()
assert<Same<typeof Public.LAYOUTS, typeof Source.LAYOUTS>>()
assert<Same<Public.Exp, Source.Exp>>()
assert<Same<Public.Edu, Source.Edu>>()
assert<Same<Public.CvData, Source.CvData>>()
assert<Same<typeof Public.emptyExp, typeof Source.emptyExp>>()
assert<Same<typeof Public.emptyEdu, typeof Source.emptyEdu>>()
assert<Same<typeof Public.HEADINGS, typeof Source.HEADINGS>>()
assert<Same<typeof Public.sampleCv, typeof Source.sampleCv>>()
assert<Same<typeof Public.parseCv, typeof Source.parseCv>>()
assert<Same<Public.DocBlock, Source.DocBlock>>()
assert<Same<Public.CvDoc, Source.CvDoc>>()
assert<Same<typeof Public.skillList, typeof Source.skillList>>()
assert<Same<typeof Public.buildDoc, typeof Source.buildDoc>>()
assert<Same<typeof Public.cvFileName, typeof Source.cvFileName>>()
assert<Same<typeof Public.STYLES, typeof Source.STYLES>>()
assert<Same<typeof Public.cvPdf, typeof Source.cvPdf>>()
assert<Same<typeof Public.cvDocx, typeof Source.cvDocx>>()

// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.PageKind, Source.PageKind>>()
assert<Same<Public.FontKind, Source.FontKind>>()
assert<Same<Public.PageOptions, Source.PageOptions>>()
assert<Same<typeof Public.PAGE_PX, typeof Source.PAGE_PX>>()
assert<Same<typeof Public.renderMarkdown, typeof Source.renderMarkdown>>()
assert<Same<typeof Public.renderHtml, typeof Source.renderHtml>>()
assert<Same<typeof Public.pageHtml, typeof Source.pageHtml>>()
assert<Same<typeof Public.PAGE_CSS, typeof Source.PAGE_CSS>>()
assert<Same<Public.DocxOptions, Source.DocxOptions>>()
assert<Same<typeof Public.markdownToDocx, typeof Source.markdownToDocx>>()

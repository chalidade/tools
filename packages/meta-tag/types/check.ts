// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Meta, Source.Meta>>()
assert<Same<typeof Public.metaHtml, typeof Source.metaHtml>>()
assert<Same<Public.Warning, Source.Warning>>()
assert<Same<typeof Public.checks, typeof Source.checks>>()
assert<Same<typeof Public.host, typeof Source.host>>()
assert<Same<typeof Public.crumbs, typeof Source.crumbs>>()
assert<Same<typeof Public.clip, typeof Source.clip>>()
assert<Same<typeof Public.robotsTxt, typeof Source.robotsTxt>>()
assert<Same<typeof Public.sitemapXml, typeof Source.sitemapXml>>()

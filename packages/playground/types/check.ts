// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Project, Source.Project>>()
assert<Same<typeof Public.STARTER, typeof Source.STARTER>>()
assert<Same<typeof Public.previewDoc, typeof Source.previewDoc>>()
assert<Same<typeof Public.singleHtml, typeof Source.singleHtml>>()
assert<Same<typeof Public.zipIndex, typeof Source.zipIndex>>()
assert<Same<typeof Public.STARTER_EN, typeof Source.STARTER_EN>>()
assert<Same<typeof Public.starterFor, typeof Source.starterFor>>()

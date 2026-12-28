// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Style, Source.Style>>()
assert<Same<typeof Public.STYLES, typeof Source.STYLES>>()
assert<Same<Public.Question, Source.Question>>()
assert<Same<typeof Public.QUESTIONS, typeof Source.QUESTIONS>>()
assert<Same<typeof Public.scores, typeof Source.scores>>()
assert<Same<typeof Public.leading, typeof Source.leading>>()

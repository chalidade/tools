// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.countWords, typeof Source.countWords>>()
assert<Same<typeof Public.wpm, typeof Source.wpm>>()
assert<Same<typeof Public.effectiveWpm, typeof Source.effectiveWpm>>()
assert<Same<Public.Band, Source.Band>>()
assert<Same<typeof Public.band, typeof Source.band>>()
assert<Same<typeof Public.tooFast, typeof Source.tooFast>>()
assert<Same<Public.Level, Source.Level>>()
assert<Same<Public.Question, Source.Question>>()
assert<Same<Public.Passage, Source.Passage>>()
assert<Same<typeof Public.PASSAGES, typeof Source.PASSAGES>>()

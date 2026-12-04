// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.StandardId, Source.StandardId>>()
assert<Same<Public.Band, Source.Band>>()
assert<Same<typeof Public.STANDARDS, typeof Source.STANDARDS>>()
assert<Same<typeof Public.ACTIVITY, typeof Source.ACTIVITY>>()
assert<Same<typeof Public.bmi, typeof Source.bmi>>()
assert<Same<typeof Public.classify, typeof Source.classify>>()
assert<Same<typeof Public.idealRange, typeof Source.idealRange>>()
assert<Same<typeof Public.bmr, typeof Source.bmr>>()

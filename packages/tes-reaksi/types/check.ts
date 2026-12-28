// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.mean, typeof Source.mean>>()
assert<Same<typeof Public.median, typeof Source.median>>()
assert<Same<typeof Public.digits, typeof Source.digits>>()
assert<Same<typeof Public.sequence, typeof Source.sequence>>()
assert<Same<typeof Public.pattern, typeof Source.pattern>>()
assert<Same<typeof Public.gradePattern, typeof Source.gradePattern>>()
assert<Same<typeof Public.rateReaction, typeof Source.rateReaction>>()

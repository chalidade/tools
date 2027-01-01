// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Op, Source.Op>>()
assert<Same<Public.Settings, Source.Settings>>()
assert<Same<Public.Problem, Source.Problem>>()
assert<Same<typeof Public.LEVELS, typeof Source.LEVELS>>()
assert<Same<typeof Public.generate, typeof Source.generate>>()
assert<Same<typeof Public.show, typeof Source.show>>()
assert<Same<typeof Public.answer, typeof Source.answer>>()

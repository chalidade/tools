// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.SIDES, typeof Source.SIDES>>()
assert<Same<Public.Rps, Source.Rps>>()
assert<Same<typeof Public.RPS, typeof Source.RPS>>()
assert<Same<typeof Public.roll, typeof Source.roll>>()
assert<Same<typeof Public.rpsResult, typeof Source.rpsResult>>()

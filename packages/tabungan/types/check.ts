// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.MAX_YEARS, typeof Source.MAX_YEARS>>()
assert<Same<typeof Public.TAX_RATE, typeof Source.TAX_RATE>>()
assert<Same<Public.Params, Source.Params>>()
assert<Same<Public.YearRow, Source.YearRow>>()
assert<Same<Public.Result, Source.Result>>()
assert<Same<typeof Public.monthlyFactor, typeof Source.monthlyFactor>>()
assert<Same<typeof Public.project, typeof Source.project>>()
assert<Same<typeof Public.monthlyForTarget, typeof Source.monthlyForTarget>>()

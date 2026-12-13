// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Status, Source.Status>>()
assert<Same<typeof Public.EMERGENCY_MONTHS, typeof Source.EMERGENCY_MONTHS>>()
assert<Same<typeof Public.monthsToReach, typeof Source.monthsToReach>>()
assert<Same<Public.PensionInput, Source.PensionInput>>()
assert<Same<Public.Pension, Source.Pension>>()
assert<Same<typeof Public.pension, typeof Source.pension>>()

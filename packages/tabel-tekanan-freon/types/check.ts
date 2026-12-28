// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.T_MIN, typeof Source.T_MIN>>()
assert<Same<typeof Public.T_MAX, typeof Source.T_MAX>>()
assert<Same<typeof Public.PRESSURES, typeof Source.PRESSURES>>()
assert<Same<typeof Public.ATM, typeof Source.ATM>>()
assert<Same<typeof Public.PSI_PER_BAR, typeof Source.PSI_PER_BAR>>()
assert<Same<Public.Unit, Source.Unit>>()
assert<Same<typeof Public.fromAbs, typeof Source.fromAbs>>()
assert<Same<typeof Public.toAbs, typeof Source.toAbs>>()
assert<Same<typeof Public.pressureAt, typeof Source.pressureAt>>()
assert<Same<typeof Public.tempAt, typeof Source.tempAt>>()
assert<Same<typeof Public.GASES, typeof Source.GASES>>()

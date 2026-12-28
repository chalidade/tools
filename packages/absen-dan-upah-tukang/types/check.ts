// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Mark, Source.Mark>>()
assert<Same<Public.PayInput, Source.PayInput>>()
assert<Same<Public.Pay, Source.Pay>>()
assert<Same<typeof Public.pay, typeof Source.pay>>()
assert<Same<typeof Public.addDays, typeof Source.addDays>>()
assert<Same<typeof Public.mondayOf, typeof Source.mondayOf>>()

// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Item, Source.Item>>()
assert<Same<Public.Person, Source.Person>>()
assert<Same<Public.Mode, Source.Mode>>()
assert<Same<Public.Rounding, Source.Rounding>>()
assert<Same<Public.Share, Source.Share>>()
assert<Same<Public.Split, Source.Split>>()
assert<Same<typeof Public.num, typeof Source.num>>()
assert<Same<typeof Public.apportion, typeof Source.apportion>>()
assert<Same<typeof Public.splitBill, typeof Source.splitBill>>()
assert<Same<typeof Public.summaryText, typeof Source.summaryText>>()

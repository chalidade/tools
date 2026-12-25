// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Kind, Source.Kind>>()
assert<Same<Public.Period, Source.Period>>()
assert<Same<Public.CashEntry, Source.CashEntry>>()
assert<Same<Public.Group, Source.Group>>()
assert<Same<typeof Public.periodKey, typeof Source.periodKey>>()
assert<Same<typeof Public.shiftPeriod, typeof Source.shiftPeriod>>()
assert<Same<typeof Public.periodLabel, typeof Source.periodLabel>>()
assert<Same<typeof Public.totals, typeof Source.totals>>()
assert<Same<typeof Public.report, typeof Source.report>>()
assert<Same<Public.DrawEntry, Source.DrawEntry>>()

// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.RULES_AS_OF, typeof Source.RULES_AS_OF>>()
assert<Same<typeof Public.OJK_CAP, typeof Source.OJK_CAP>>()
assert<Same<Public.LoanUse, Source.LoanUse>>()
assert<Same<Public.RateBasis, Source.RateBasis>>()
assert<Same<Public.RatePer, Source.RatePer>>()
assert<Same<Public.MonthlyOffer, Source.MonthlyOffer>>()
assert<Same<Public.Row, Source.Row>>()
assert<Same<Public.Result, Source.Result>>()
assert<Same<typeof Public.solveRate, typeof Source.solveRate>>()
assert<Same<typeof Public.monthlyOffer, typeof Source.monthlyOffer>>()
assert<Same<Public.DailyOffer, Source.DailyOffer>>()
assert<Same<typeof Public.dailyOffer, typeof Source.dailyOffer>>()

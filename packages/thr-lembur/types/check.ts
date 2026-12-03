// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.RULES_AS_OF, typeof Source.RULES_AS_OF>>()
assert<Same<typeof Public.RULES_SOURCE, typeof Source.RULES_SOURCE>>()
assert<Same<typeof Public.HOURLY_DIVISOR, typeof Source.HOURLY_DIVISOR>>()
assert<Same<typeof Public.THR_MIN_MONTHS, typeof Source.THR_MIN_MONTHS>>()
assert<Same<typeof Public.THR_FULL_MONTHS, typeof Source.THR_FULL_MONTHS>>()
assert<Same<Public.Tier, Source.Tier>>()
assert<Same<Public.DayType, Source.DayType>>()
assert<Same<typeof Public.tiers, typeof Source.tiers>>()
assert<Same<typeof Public.MAX_OVERTIME_PER_DAY, typeof Source.MAX_OVERTIME_PER_DAY>>()
assert<Same<typeof Public.MAX_OVERTIME_PER_WEEK, typeof Source.MAX_OVERTIME_PER_WEEK>>()
assert<Same<Public.ThrResult, Source.ThrResult>>()
assert<Same<typeof Public.thr, typeof Source.thr>>()
assert<Same<typeof Public.hourlyWage, typeof Source.hourlyWage>>()
assert<Same<Public.Step, Source.Step>>()
assert<Same<typeof Public.overtimeDay, typeof Source.overtimeDay>>()

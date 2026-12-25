// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.RULES_AS_OF, typeof Source.RULES_AS_OF>>()
assert<Same<typeof Public.RULES_SINCE, typeof Source.RULES_SINCE>>()
assert<Same<typeof Public.RULES_SOURCE, typeof Source.RULES_SOURCE>>()
assert<Same<typeof Public.PESANGON_TABLE, typeof Source.PESANGON_TABLE>>()
assert<Same<typeof Public.UPMK_TABLE, typeof Source.UPMK_TABLE>>()
assert<Same<typeof Public.LEAVE_DIVISOR, typeof Source.LEAVE_DIVISOR>>()
assert<Same<Public.Reason, Source.Reason>>()
assert<Same<typeof Public.REASONS, typeof Source.REASONS>>()
assert<Same<typeof Public.wholeYears, typeof Source.wholeYears>>()
assert<Same<typeof Public.pesangonMonths, typeof Source.pesangonMonths>>()
assert<Same<typeof Public.upmkMonths, typeof Source.upmkMonths>>()
assert<Same<Public.Severance, Source.Severance>>()
assert<Same<typeof Public.severance, typeof Source.severance>>()

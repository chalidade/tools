// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.RATES_CHECKED, typeof Source.RATES_CHECKED>>()
assert<Same<Public.Metrics, Source.Metrics>>()
assert<Same<typeof Public.interactions, typeof Source.interactions>>()
assert<Same<typeof Public.erFollowers, typeof Source.erFollowers>>()
assert<Same<typeof Public.erReach, typeof Source.erReach>>()
assert<Same<Public.Tier, Source.Tier>>()
assert<Same<typeof Public.TIERS, typeof Source.TIERS>>()
assert<Same<typeof Public.tierOf, typeof Source.tierOf>>()
assert<Same<Public.Format, Source.Format>>()
assert<Same<typeof Public.FORMAT_FACTOR, typeof Source.FORMAT_FACTOR>>()
assert<Same<typeof Public.estimate, typeof Source.estimate>>()
assert<Same<typeof Public.erLabel, typeof Source.erLabel>>()

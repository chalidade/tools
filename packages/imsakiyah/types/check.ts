// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.RamadanYear, Source.RamadanYear>>()
assert<Same<typeof Public.RAMADAN, typeof Source.RAMADAN>>()
assert<Same<Public.Version, Source.Version>>()
assert<Same<typeof Public.currentRamadan, typeof Source.currentRamadan>>()
assert<Same<typeof Public.addDaysISO, typeof Source.addDaysISO>>()
assert<Same<Public.Place, Source.Place>>()
assert<Same<Public.PrayerKey, Source.PrayerKey>>()
assert<Same<Public.PrayerTimes, Source.PrayerTimes>>()
assert<Same<typeof Public.prayerTimes, typeof Source.prayerTimes>>()
assert<Same<typeof Public.clock, typeof Source.clock>>()
assert<Same<Public.Method, Source.Method>>()

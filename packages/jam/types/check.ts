// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Alarm, Source.Alarm>>()
assert<Same<typeof Public.stampOf, typeof Source.stampOf>>()
assert<Same<typeof Public.isDue, typeof Source.isDue>>()
assert<Same<typeof Public.minutesUntil, typeof Source.minutesUntil>>()
assert<Same<typeof Public.zoneOffset, typeof Source.zoneOffset>>()
assert<Same<typeof Public.allZones, typeof Source.allZones>>()
assert<Same<typeof Public.cityOf, typeof Source.cityOf>>()

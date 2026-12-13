// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Day, Source.Day>>()
assert<Same<typeof Public.YEARS, typeof Source.YEARS>>()
assert<Same<typeof Public.daysOff, typeof Source.daysOff>>()
assert<Same<Public.Stretch, Source.Stretch>>()
assert<Same<typeof Public.longWeekends, typeof Source.longWeekends>>()
assert<Same<Public.Bridge, Source.Bridge>>()
assert<Same<typeof Public.bridgeDays, typeof Source.bridgeDays>>()
assert<Same<typeof Public.holidayName, typeof Source.holidayName>>()
assert<Same<typeof Public.longDate, typeof Source.longDate>>()
assert<Same<typeof Public.holidayListText, typeof Source.holidayListText>>()
assert<Same<typeof Public.longWeekendText, typeof Source.longWeekendText>>()
assert<Same<typeof Public.bridgeText, typeof Source.bridgeText>>()

// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Status, Source.Status>>()
assert<Same<Public.Slot, Source.Slot>>()
assert<Same<Public.Student, Source.Student>>()
assert<Same<Public.Mark, Source.Mark>>()
assert<Same<Public.LesData, Source.LesData>>()
assert<Same<typeof Public.blank, typeof Source.blank>>()
assert<Same<typeof Public.used, typeof Source.used>>()
assert<Same<typeof Public.remaining, typeof Source.remaining>>()
assert<Same<typeof Public.setMark, typeof Source.setMark>>()
assert<Same<typeof Public.DAYS, typeof Source.DAYS>>()
assert<Same<typeof Public.iso, typeof Source.iso>>()
assert<Same<typeof Public.dayOf, typeof Source.dayOf>>()
assert<Same<typeof Public.scheduled, typeof Source.scheduled>>()
assert<Same<typeof Public.monthSummary, typeof Source.monthSummary>>()

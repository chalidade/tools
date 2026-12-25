// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Watch, Source.Watch>>()
assert<Same<typeof Public.NEW_WATCH, typeof Source.NEW_WATCH>>()
assert<Same<typeof Public.elapsed, typeof Source.elapsed>>()
assert<Same<typeof Public.startWatch, typeof Source.startWatch>>()
assert<Same<typeof Public.pauseWatch, typeof Source.pauseWatch>>()
assert<Same<typeof Public.lapWatch, typeof Source.lapWatch>>()
assert<Same<typeof Public.splits, typeof Source.splits>>()
assert<Same<Public.Countdown, Source.Countdown>>()
assert<Same<typeof Public.remaining, typeof Source.remaining>>()
assert<Same<typeof Public.newCountdown, typeof Source.newCountdown>>()
assert<Same<typeof Public.runCountdown, typeof Source.runCountdown>>()
assert<Same<typeof Public.pauseCountdown, typeof Source.pauseCountdown>>()
assert<Same<typeof Public.resetCountdown, typeof Source.resetCountdown>>()
assert<Same<typeof Public.addTime, typeof Source.addTime>>()
assert<Same<typeof Public.parseDuration, typeof Source.parseDuration>>()

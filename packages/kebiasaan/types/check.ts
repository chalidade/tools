// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Habit, Source.Habit>>()
assert<Same<typeof Public.streak, typeof Source.streak>>()
assert<Same<typeof Public.longestStreak, typeof Source.longestStreak>>()
assert<Same<typeof Public.rate, typeof Source.rate>>()
assert<Same<typeof Public.heatmap, typeof Source.heatmap>>()
assert<Same<typeof Public.toggleDay, typeof Source.toggleDay>>()
assert<Same<typeof Public.QURAN_PAGES, typeof Source.QURAN_PAGES>>()
assert<Same<typeof Public.juzOfPage, typeof Source.juzOfPage>>()
assert<Same<Public.Khatam, Source.Khatam>>()
assert<Same<typeof Public.khatamStats, typeof Source.khatamStats>>()

// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Repeat, Source.Repeat>>()
assert<Same<Public.Priority, Source.Priority>>()
assert<Same<Public.Sub, Source.Sub>>()
assert<Same<Public.Task, Source.Task>>()
assert<Same<typeof Public.todayIso, typeof Source.todayIso>>()
assert<Same<typeof Public.blankTask, typeof Source.blankTask>>()
assert<Same<typeof Public.quickParse, typeof Source.quickParse>>()
assert<Same<typeof Public.nextOccurrence, typeof Source.nextOccurrence>>()
assert<Same<Public.View, Source.View>>()
assert<Same<typeof Public.inView, typeof Source.inView>>()
assert<Same<typeof Public.sortTasks, typeof Source.sortTasks>>()
assert<Same<typeof Public.asText, typeof Source.asText>>()

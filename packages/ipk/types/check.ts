// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.ScaleId, Source.ScaleId>>()
assert<Same<typeof Public.SCALES, typeof Source.SCALES>>()
assert<Same<Public.Course, Source.Course>>()
assert<Same<Public.Semester, Source.Semester>>()
assert<Same<typeof Public.points, typeof Source.points>>()
assert<Same<Public.Tally, Source.Tally>>()
assert<Same<typeof Public.tally, typeof Source.tally>>()
assert<Same<typeof Public.gpa, typeof Source.gpa>>()
assert<Same<typeof Public.neededAverage, typeof Source.neededAverage>>()
assert<Same<Public.Subject, Source.Subject>>()
assert<Same<typeof Public.reportAverage, typeof Source.reportAverage>>()

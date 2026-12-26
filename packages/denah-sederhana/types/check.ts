// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Room, Source.Room>>()
assert<Same<Public.Plan, Source.Plan>>()
assert<Same<typeof Public.snap, typeof Source.snap>>()
assert<Same<typeof Public.area, typeof Source.area>>()
assert<Same<typeof Public.planSvg, typeof Source.planSvg>>()
assert<Same<typeof Public.planPdf, typeof Source.planPdf>>()

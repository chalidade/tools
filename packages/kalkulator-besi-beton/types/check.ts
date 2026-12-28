// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.DIAMETERS, typeof Source.DIAMETERS>>()
assert<Same<typeof Public.STOCK_LENGTH, typeof Source.STOCK_LENGTH>>()
assert<Same<typeof Public.kgPerM, typeof Source.kgPerM>>()
assert<Same<Public.Bar, Source.Bar>>()
assert<Same<typeof Public.cutPlan, typeof Source.cutPlan>>()

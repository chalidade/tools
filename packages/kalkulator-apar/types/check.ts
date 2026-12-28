// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Hazard, Source.Hazard>>()
assert<Same<typeof Public.NFPA_AREA, typeof Source.NFPA_AREA>>()
assert<Same<typeof Public.NFPA_RATING, typeof Source.NFPA_RATING>>()
assert<Same<typeof Public.SPACING_M, typeof Source.SPACING_M>>()
assert<Same<typeof Public.count, typeof Source.count>>()

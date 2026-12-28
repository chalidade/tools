// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Mix, Source.Mix>>()
assert<Same<typeof Public.MIXES, typeof Source.MIXES>>()
assert<Same<typeof Public.SAND_KG_M3, typeof Source.SAND_KG_M3>>()
assert<Same<typeof Public.GRAVEL_KG_M3, typeof Source.GRAVEL_KG_M3>>()
assert<Same<Public.Shape, Source.Shape>>()
assert<Same<typeof Public.volume, typeof Source.volume>>()
assert<Same<typeof Public.materials, typeof Source.materials>>()

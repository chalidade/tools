// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Region, Source.Region>>()
assert<Same<Public.Mode, Source.Mode>>()
assert<Same<typeof Public.rectFrom, typeof Source.rectFrom>>()
assert<Same<typeof Public.pixelBlock, typeof Source.pixelBlock>>()
assert<Same<typeof Public.blurRadius, typeof Source.blurRadius>>()
assert<Same<typeof Public.blurRGBA, typeof Source.blurRGBA>>()
assert<Same<typeof Public.pixelateRGBA, typeof Source.pixelateRGBA>>()

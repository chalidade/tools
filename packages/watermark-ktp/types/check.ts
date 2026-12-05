// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.watermarkText, typeof Source.watermarkText>>()
assert<Same<typeof Public.tileCenters, typeof Source.tileCenters>>()
assert<Same<typeof Public.ID_MARK_COLORS, typeof Source.ID_MARK_COLORS>>()
assert<Same<Public.IdMarkColor, Source.IdMarkColor>>()
assert<Same<Public.IdMarkOptions, Source.IdMarkOptions>>()
assert<Same<typeof Public.drawIdWatermark, typeof Source.drawIdWatermark>>()

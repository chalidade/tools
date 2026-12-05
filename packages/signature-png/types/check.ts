// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.InkOptions, Source.InkOptions>>()
assert<Same<typeof Public.hexToRgb, typeof Source.hexToRgb>>()
assert<Same<typeof Public.luminance, typeof Source.luminance>>()
assert<Same<typeof Public.removeSpecks, typeof Source.removeSpecks>>()
assert<Same<typeof Public.extractInk, typeof Source.extractInk>>()
assert<Same<typeof Public.inkBounds, typeof Source.inkBounds>>()

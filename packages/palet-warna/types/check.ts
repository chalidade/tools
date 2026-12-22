// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.rgbToLab, typeof Source.rgbToLab>>()
assert<Same<typeof Public.labToRgb, typeof Source.labToRgb>>()
assert<Same<Public.Swatch, Source.Swatch>>()
assert<Same<typeof Public.kmeansPalette, typeof Source.kmeansPalette>>()
assert<Same<typeof Public.names, typeof Source.names>>()
assert<Same<typeof Public.toCss, typeof Source.toCss>>()
assert<Same<typeof Public.toTailwind, typeof Source.toTailwind>>()
assert<Same<typeof Public.toJson, typeof Source.toJson>>()
assert<Same<typeof Public.toAse, typeof Source.toAse>>()
assert<Same<Public.RGB, Source.RGB>>()
assert<Same<typeof Public.parseColor, typeof Source.parseColor>>()

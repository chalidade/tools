// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Stop, Source.Stop>>()
assert<Same<Public.GradientKind, Source.GradientKind>>()
assert<Same<typeof Public.gradientCss, typeof Source.gradientCss>>()
assert<Same<Public.Shadow, Source.Shadow>>()
assert<Same<typeof Public.withAlpha, typeof Source.withAlpha>>()
assert<Same<typeof Public.shadowCss, typeof Source.shadowCss>>()
assert<Same<typeof Public.blobRadius, typeof Source.blobRadius>>()
assert<Same<typeof Public.randomBlob, typeof Source.randomBlob>>()
assert<Same<typeof Public.glassCss, typeof Source.glassCss>>()
assert<Same<Public.Harmony, Source.Harmony>>()
assert<Same<typeof Public.harmony, typeof Source.harmony>>()
assert<Same<typeof Public.shades, typeof Source.shades>>()
assert<Same<typeof Public.hex, typeof Source.hex>>()
assert<Same<typeof Public.ratio, typeof Source.ratio>>()
assert<Same<typeof Public.tw, typeof Source.tw>>()
assert<Same<Public.RGB, Source.RGB>>()
assert<Same<typeof Public.parseColor, typeof Source.parseColor>>()

// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Pt, Source.Pt>>()
assert<Same<Public.Quad, Source.Quad>>()
assert<Same<Public.Rgba, Source.Rgba>>()
assert<Same<typeof Public.solveLinear, typeof Source.solveLinear>>()
assert<Same<typeof Public.homography, typeof Source.homography>>()
assert<Same<typeof Public.applyH, typeof Source.applyH>>()
assert<Same<typeof Public.outputSize, typeof Source.outputSize>>()
assert<Same<typeof Public.warpQuad, typeof Source.warpQuad>>()
assert<Same<typeof Public.defaultQuad, typeof Source.defaultQuad>>()
assert<Same<typeof Public.quadArea, typeof Source.quadArea>>()
assert<Same<typeof Public.isConvex, typeof Source.isConvex>>()
assert<Same<typeof Public.detectDocument, typeof Source.detectDocument>>()
assert<Same<Public.ScanMode, Source.ScanMode>>()
assert<Same<typeof Public.applyScanMode, typeof Source.applyScanMode>>()

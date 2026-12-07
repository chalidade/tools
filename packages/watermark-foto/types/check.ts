// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Position, Source.Position>>()
assert<Same<typeof Public.POSITIONS, typeof Source.POSITIONS>>()
assert<Same<Public.Placement, Source.Placement>>()
assert<Same<Public.LayoutOpts, Source.LayoutOpts>>()
assert<Same<typeof Public.placeMarks, typeof Source.placeMarks>>()
assert<Same<typeof Public.fitSize, typeof Source.fitSize>>()
assert<Same<Public.MarkOpts, Source.MarkOpts>>()
assert<Same<Public.Logo, Source.Logo>>()
assert<Same<typeof Public.renderMarked, typeof Source.renderMarked>>()
assert<Same<Public.ProcessOpts, Source.ProcessOpts>>()
assert<Same<typeof Public.outputType, typeof Source.outputType>>()
assert<Same<typeof Public.loadLogo, typeof Source.loadLogo>>()
assert<Same<typeof Public.processPhoto, typeof Source.processPhoto>>()

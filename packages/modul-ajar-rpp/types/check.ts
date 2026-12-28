// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Block, Source.Block>>()
assert<Same<typeof Public.docxBlob, typeof Source.docxBlob>>()
assert<Same<Public.Plan, Source.Plan>>()
assert<Same<typeof Public.DIMENSIONS, typeof Source.DIMENSIONS>>()
assert<Same<typeof Public.blank, typeof Source.blank>>()
assert<Same<typeof Public.planBlocks, typeof Source.planBlocks>>()

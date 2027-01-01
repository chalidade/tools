// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.PAGE_W, typeof Source.PAGE_W>>()
assert<Same<typeof Public.PAGE_H, typeof Source.PAGE_H>>()
assert<Same<Public.SheetOpts, Source.SheetOpts>>()
assert<Same<typeof Public.drawSheets, typeof Source.drawSheets>>()

// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.LineItem, Source.LineItem>>()
assert<Same<Public.Section, Source.Section>>()
assert<Same<Public.Adjustments, Source.Adjustments>>()
assert<Same<typeof Public.itemTotal, typeof Source.itemTotal>>()
assert<Same<typeof Public.sectionTotal, typeof Source.sectionTotal>>()
assert<Same<typeof Public.totals, typeof Source.totals>>()
assert<Same<typeof Public.roman, typeof Source.roman>>()

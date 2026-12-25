// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Side, Source.Side>>()
assert<Same<Public.Entry, Source.Entry>>()
assert<Same<Public.Person, Source.Person>>()
assert<Same<typeof Public.balance, typeof Source.balance>>()
assert<Same<typeof Public.totals, typeof Source.totals>>()
assert<Same<typeof Public.templates, typeof Source.templates>>()

// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.ElementCategory, Source.ElementCategory>>()
assert<Same<Public.Element, Source.Element>>()
assert<Same<typeof Public.elements, typeof Source.elements>>()
assert<Same<typeof Public.bySymbol, typeof Source.bySymbol>>()
assert<Same<typeof Public.periodOf, typeof Source.periodOf>>()
assert<Same<typeof Public.groupOf, typeof Source.groupOf>>()
assert<Same<typeof Public.groupName, typeof Source.groupName>>()
assert<Same<typeof Public.blockOf, typeof Source.blockOf>>()
assert<Same<typeof Public.outerElectrons, typeof Source.outerElectrons>>()
assert<Same<typeof Public.isMassNumber, typeof Source.isMassNumber>>()
assert<Same<typeof Public.findElement, typeof Source.findElement>>()

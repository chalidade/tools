// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Unit, Source.Unit>>()
assert<Same<Public.Adj, Source.Adj>>()
assert<Same<Public.Target, Source.Target>>()
assert<Same<Public.Costs, Source.Costs>>()
assert<Same<Public.Inputs, Source.Inputs>>()
assert<Same<Public.Result, Source.Result>>()
assert<Same<typeof Public.hppPerUnit, typeof Source.hppPerUnit>>()
assert<Same<typeof Public.evaluate, typeof Source.evaluate>>()
assert<Same<typeof Public.solve, typeof Source.solve>>()

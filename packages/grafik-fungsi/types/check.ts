// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.FnError, typeof Source.FnError>>()
assert<Same<Public.F, Source.F>>()
assert<Same<typeof Public.compile, typeof Source.compile>>()
assert<Same<typeof Public.zeros, typeof Source.zeros>>()
assert<Same<typeof Public.extrema, typeof Source.extrema>>()
assert<Same<typeof Public.niceStep, typeof Source.niceStep>>()

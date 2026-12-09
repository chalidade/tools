// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Kind, Source.Kind>>()
assert<Same<Public.Field, Source.Field>>()
assert<Same<Public.Inspected, Source.Inspected>>()
assert<Same<typeof Public.kindOf, typeof Source.kindOf>>()
assert<Same<typeof Public.inspect, typeof Source.inspect>>()
assert<Same<typeof Public.strip, typeof Source.strip>>()

// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.parseNumbers, typeof Source.parseNumbers>>()
assert<Same<Public.TResult, Source.TResult>>()
assert<Same<typeof Public.oneSample, typeof Source.oneSample>>()
assert<Same<typeof Public.paired, typeof Source.paired>>()
assert<Same<typeof Public.independent, typeof Source.independent>>()
assert<Same<typeof Public.chiSquare, typeof Source.chiSquare>>()
assert<Same<typeof Public.correlation, typeof Source.correlation>>()
assert<Same<typeof Public.strength, typeof Source.strength>>()

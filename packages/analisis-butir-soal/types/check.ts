// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Parsed, Source.Parsed>>()
assert<Same<typeof Public.parseSheet, typeof Source.parseSheet>>()
assert<Same<typeof Public.analyse, typeof Source.analyse>>()
assert<Same<typeof Public.difficulty, typeof Source.difficulty>>()
assert<Same<typeof Public.discrimination, typeof Source.discrimination>>()

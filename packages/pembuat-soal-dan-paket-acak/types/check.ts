// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Question, Source.Question>>()
assert<Same<typeof Public.parseBank, typeof Source.parseBank>>()
assert<Same<typeof Public.rng, typeof Source.rng>>()
assert<Same<typeof Public.hash, typeof Source.hash>>()
assert<Same<typeof Public.makePackage, typeof Source.makePackage>>()
assert<Same<typeof Public.LETTERS, typeof Source.LETTERS>>()

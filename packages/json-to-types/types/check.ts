// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.T, Source.T>>()
assert<Same<Public.Field, Source.Field>>()
assert<Same<typeof Public.infer, typeof Source.infer>>()
assert<Same<typeof Public.merge, typeof Source.merge>>()
assert<Same<typeof Public.pascal, typeof Source.pascal>>()
assert<Same<Public.Lang, Source.Lang>>()
assert<Same<Public.Opts, Source.Opts>>()
assert<Same<typeof Public.generate, typeof Source.generate>>()

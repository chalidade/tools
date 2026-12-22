// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.parseV4, typeof Source.parseV4>>()
assert<Same<typeof Public.v4, typeof Source.v4>>()
assert<Same<typeof Public.prefixFromMask, typeof Source.prefixFromMask>>()
assert<Same<Public.V4Info, Source.V4Info>>()
assert<Same<typeof Public.parseCidr4, typeof Source.parseCidr4>>()
assert<Same<typeof Public.info4, typeof Source.info4>>()
assert<Same<typeof Public.split4, typeof Source.split4>>()
assert<Same<typeof Public.parseV6, typeof Source.parseV6>>()
assert<Same<typeof Public.expandV6, typeof Source.expandV6>>()
assert<Same<typeof Public.compressV6, typeof Source.compressV6>>()
assert<Same<Public.V6Info, Source.V6Info>>()
assert<Same<typeof Public.parseCidr6, typeof Source.parseCidr6>>()
assert<Same<typeof Public.info6, typeof Source.info6>>()

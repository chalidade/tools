// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Req, Source.Req>>()
assert<Same<typeof Public.tokenize, typeof Source.tokenize>>()
assert<Same<typeof Public.parseCurl, typeof Source.parseCurl>>()
assert<Same<typeof Public.toCurl, typeof Source.toCurl>>()
assert<Same<typeof Public.toFetch, typeof Source.toFetch>>()
assert<Same<typeof Public.toAxios, typeof Source.toAxios>>()
assert<Same<typeof Public.toPython, typeof Source.toPython>>()
assert<Same<typeof Public.toGo, typeof Source.toGo>>()
assert<Same<typeof Public.toPhp, typeof Source.toPhp>>()
assert<Same<typeof Public.TARGETS, typeof Source.TARGETS>>()
assert<Same<Public.Target, Source.Target>>()

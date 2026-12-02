// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.ZONES, typeof Source.ZONES>>()
assert<Same<typeof Public.parseInput, typeof Source.parseInput>>()
assert<Same<typeof Public.relative, typeof Source.relative>>()
assert<Same<typeof Public.inZone, typeof Source.inZone>>()
assert<Same<typeof Public.wallClock, typeof Source.wallClock>>()
assert<Same<typeof Public.fromWallClock, typeof Source.fromWallClock>>()

// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.LEVELS, typeof Source.LEVELS>>()
assert<Same<typeof Public.rounded, typeof Source.rounded>>()
assert<Same<typeof Public.ratioOf, typeof Source.ratioOf>>()
assert<Same<typeof Public.formatRatio, typeof Source.formatRatio>>()
assert<Same<typeof Public.nearestPassing, typeof Source.nearestPassing>>()
assert<Same<Public.RGB, Source.RGB>>()
assert<Same<typeof Public.toHex, typeof Source.toHex>>()
assert<Same<typeof Public.parseColor, typeof Source.parseColor>>()

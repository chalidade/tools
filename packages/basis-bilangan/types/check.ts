// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.PREFIX_BASE, typeof Source.PREFIX_BASE>>()
assert<Same<typeof Public.parseBase, typeof Source.parseBase>>()
assert<Same<typeof Public.toBase, typeof Source.toBase>>()
assert<Same<typeof Public.group, typeof Source.group>>()
assert<Same<typeof Public.WIDTHS, typeof Source.WIDTHS>>()
assert<Same<Public.Twos, Source.Twos>>()
assert<Same<typeof Public.twos, typeof Source.twos>>()

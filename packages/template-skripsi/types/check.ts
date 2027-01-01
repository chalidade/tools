// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Chapter, Source.Chapter>>()
assert<Same<Public.Format, Source.Format>>()
assert<Same<Public.Info, Source.Info>>()
assert<Same<Public.Front, Source.Front>>()
assert<Same<Public.Logo, Source.Logo>>()
assert<Same<typeof Public.roman, typeof Source.roman>>()
assert<Same<typeof Public.subLabel, typeof Source.subLabel>>()
assert<Same<typeof Public.PRESETS, typeof Source.PRESETS>>()
assert<Same<typeof Public.buildDocx, typeof Source.buildDocx>>()

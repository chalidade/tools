// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.FitMode, Source.FitMode>>()
assert<Same<Public.FitOpts, Source.FitOpts>>()
assert<Same<typeof Public.coverSource, typeof Source.coverSource>>()
assert<Same<typeof Public.containRect, typeof Source.containRect>>()
assert<Same<typeof Public.drawFitted, typeof Source.drawFitted>>()
assert<Same<Public.SocialSize, Source.SocialSize>>()
assert<Same<typeof Public.CHECKED, typeof Source.CHECKED>>()
assert<Same<typeof Public.SIZES, typeof Source.SIZES>>()

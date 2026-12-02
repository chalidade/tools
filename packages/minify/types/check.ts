// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Lang, Source.Lang>>()
assert<Same<Public.Mode, Source.Mode>>()
assert<Same<typeof Public.CodeError, typeof Source.CodeError>>()
assert<Same<typeof Public.minifyJs, typeof Source.minifyJs>>()
assert<Same<typeof Public.minifyCss, typeof Source.minifyCss>>()
assert<Same<typeof Public.minifyHtml, typeof Source.minifyHtml>>()
assert<Same<typeof Public.beautifyCode, typeof Source.beautifyCode>>()

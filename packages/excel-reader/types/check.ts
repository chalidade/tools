// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.DocKind, Source.DocKind>>()
assert<Same<typeof Public.DOC_KINDS, typeof Source.DOC_KINDS>>()
assert<Same<Public.Detected, Source.Detected>>()
assert<Same<typeof Public.ACCEPT, typeof Source.ACCEPT>>()
assert<Same<typeof Public.detectDocument, typeof Source.detectDocument>>()
assert<Same<typeof Public.acceptAll, typeof Source.acceptAll>>()

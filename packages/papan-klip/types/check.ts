// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Snippet, Source.Snippet>>()
assert<Same<typeof Public.placeholders, typeof Source.placeholders>>()
assert<Same<typeof Public.fill, typeof Source.fill>>()
assert<Same<typeof Public.looksSecret, typeof Source.looksSecret>>()
assert<Same<typeof Public.sortSnippets, typeof Source.sortSnippets>>()
assert<Same<typeof Public.matches, typeof Source.matches>>()

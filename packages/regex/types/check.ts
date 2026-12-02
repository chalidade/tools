// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.RegexJob, Source.RegexJob>>()
assert<Same<Public.RegexMatch, Source.RegexMatch>>()
assert<Same<Public.RegexReply, Source.RegexReply>>()
assert<Same<typeof Public.runRegex, typeof Source.runRegex>>()
assert<Same<typeof Public.groupNames, typeof Source.groupNames>>()

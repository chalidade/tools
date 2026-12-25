// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Role, Source.Role>>()
assert<Same<typeof Public.ROLES, typeof Source.ROLES>>()
assert<Same<typeof Public.defaultRoles, typeof Source.defaultRoles>>()
assert<Same<typeof Public.deal, typeof Source.deal>>()
assert<Same<typeof Public.NIGHT, typeof Source.NIGHT>>()

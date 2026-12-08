// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.ITERATIONS, typeof Source.ITERATIONS>>()
assert<Same<typeof Public.BadPasswordError, typeof Source.BadPasswordError>>()
assert<Same<typeof Public.NotEncryptedError, typeof Source.NotEncryptedError>>()
assert<Same<typeof Public.encryptBytes, typeof Source.encryptBytes>>()
assert<Same<typeof Public.hasMagic, typeof Source.hasMagic>>()
assert<Same<typeof Public.isEncrypted, typeof Source.isEncrypted>>()
assert<Same<typeof Public.decryptBytes, typeof Source.decryptBytes>>()

// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.ITERATIONS, typeof Source.ITERATIONS>>()
assert<Same<typeof Public.MAX_FILE, typeof Source.MAX_FILE>>()
assert<Same<Public.Meta, Source.Meta>>()
assert<Same<Public.Sealed, Source.Sealed>>()
assert<Same<Public.Record, Source.Record>>()
assert<Same<Public.Item, Source.Item>>()
assert<Same<typeof Public.BadPasswordError, typeof Source.BadPasswordError>>()
assert<Same<typeof Public.BadBackupError, typeof Source.BadBackupError>>()
assert<Same<typeof Public.deriveKey, typeof Source.deriveKey>>()
assert<Same<typeof Public.createVault, typeof Source.createVault>>()
assert<Same<typeof Public.unlockVault, typeof Source.unlockVault>>()
assert<Same<typeof Public.sealItem, typeof Source.sealItem>>()
assert<Same<typeof Public.openItem, typeof Source.openItem>>()
assert<Same<typeof Public.buildBackup, typeof Source.buildBackup>>()
assert<Same<typeof Public.parseBackup, typeof Source.parseBackup>>()

// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.RenameInput, Source.RenameInput>>()
assert<Same<Public.RenameOptions, Source.RenameOptions>>()
assert<Same<typeof Public.cleanName, typeof Source.cleanName>>()
assert<Same<typeof Public.splitName, typeof Source.splitName>>()
assert<Same<typeof Public.newName, typeof Source.newName>>()
assert<Same<typeof Public.renameAll, typeof Source.renameAll>>()
assert<Same<typeof Public.parseExifDate, typeof Source.parseExifDate>>()

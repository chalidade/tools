// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.ZipEntry, Source.ZipEntry>>()
assert<Same<typeof Public.safePath, typeof Source.safePath>>()
assert<Same<typeof Public.filePath, typeof Source.filePath>>()
assert<Same<typeof Public.uniquePaths, typeof Source.uniquePaths>>()
assert<Same<typeof Public.createZip, typeof Source.createZip>>()

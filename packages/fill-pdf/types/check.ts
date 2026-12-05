// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.isPdfFile, typeof Source.isPdfFile>>()
assert<Same<typeof Public.LockedPdfError, typeof Source.LockedPdfError>>()
assert<Same<Public.FieldKind, Source.FieldKind>>()
assert<Same<Public.FormField, Source.FormField>>()
assert<Same<Public.FormValues, Source.FormValues>>()
assert<Same<Public.FormInfo, Source.FormInfo>>()
assert<Same<typeof Public.readForm, typeof Source.readForm>>()
assert<Same<typeof Public.changed, typeof Source.changed>>()
assert<Same<typeof Public.fillForm, typeof Source.fillForm>>()

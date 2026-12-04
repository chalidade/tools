// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Out, Source.Out>>()
assert<Same<Public.Separator, Source.Separator>>()
assert<Same<typeof Public.typed, typeof Source.typed>>()
assert<Same<typeof Public.readAny, typeof Source.readAny>>()
assert<Same<typeof Public.toCsv, typeof Source.toCsv>>()
assert<Same<typeof Public.toJsonRows, typeof Source.toJsonRows>>()
assert<Same<typeof Public.convertTables, typeof Source.convertTables>>()
assert<Same<typeof Public.UnreadableFileError, typeof Source.UnreadableFileError>>()
assert<Same<Public.Value, Source.Value>>()
assert<Same<Public.Table, Source.Table>>()
assert<Same<Public.OutSheet, Source.OutSheet>>()

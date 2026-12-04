// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Value, Source.Value>>()
assert<Same<Public.Table, Source.Table>>()
assert<Same<typeof Public.parseCsv, typeof Source.parseCsv>>()
assert<Same<typeof Public.toCsv, typeof Source.toCsv>>()
assert<Same<typeof Public.toTable, typeof Source.toTable>>()
assert<Same<Public.Merged, Source.Merged>>()
assert<Same<Public.MergeOptions, Source.MergeOptions>>()
assert<Same<typeof Public.mergeTables, typeof Source.mergeTables>>()
assert<Same<Public.Group, Source.Group>>()
assert<Same<typeof Public.valueLabel, typeof Source.valueLabel>>()
assert<Same<typeof Public.splitByColumn, typeof Source.splitByColumn>>()
assert<Same<typeof Public.sheetNames, typeof Source.sheetNames>>()
assert<Same<typeof Public.fileNames, typeof Source.fileNames>>()
assert<Same<Public.LoadedFile, Source.LoadedFile>>()
assert<Same<typeof Public.UnreadableFileError, typeof Source.UnreadableFileError>>()
assert<Same<typeof Public.readFile, typeof Source.readFile>>()
assert<Same<Public.OutSheet, Source.OutSheet>>()
assert<Same<typeof Public.buildWorkbook, typeof Source.buildWorkbook>>()
assert<Same<typeof Public.buildCsv, typeof Source.buildCsv>>()
assert<Same<typeof Public.buildZip, typeof Source.buildZip>>()

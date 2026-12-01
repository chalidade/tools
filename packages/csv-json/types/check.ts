// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.CsvToJsonOptions, Source.CsvToJsonOptions>>()
assert<Same<typeof Public.csvToJson, typeof Source.csvToJson>>()
assert<Same<typeof Public.jsonToCsv, typeof Source.jsonToCsv>>()
assert<Same<Public.CsvSeparator, Source.CsvSeparator>>()
assert<Same<typeof Public.detectSeparator, typeof Source.detectSeparator>>()
assert<Same<typeof Public.parseCsv, typeof Source.parseCsv>>()
assert<Same<typeof Public.toCsv, typeof Source.toCsv>>()

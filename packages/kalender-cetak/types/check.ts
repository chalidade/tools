// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Cell, Source.Cell>>()
assert<Same<Public.Extras, Source.Extras>>()
assert<Same<typeof Public.SUPPORTED_YEARS, typeof Source.SUPPORTED_YEARS>>()
assert<Same<typeof Public.daysInMonth, typeof Source.daysInMonth>>()
assert<Same<typeof Public.yearHolidays, typeof Source.yearHolidays>>()
assert<Same<typeof Public.monthCells, typeof Source.monthCells>>()
assert<Same<typeof Public.monthGrid, typeof Source.monthGrid>>()
assert<Same<typeof Public.isRed, typeof Source.isRed>>()
assert<Same<typeof Public.MONTHS, typeof Source.MONTHS>>()
assert<Same<typeof Public.WEEKDAYS, typeof Source.WEEKDAYS>>()
assert<Same<Public.PdfOpts, Source.PdfOpts>>()
assert<Same<typeof Public.buildCalendarPdf, typeof Source.buildCalendarPdf>>()

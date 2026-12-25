// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.TxType, Source.TxType>>()
assert<Same<Public.Tx, Source.Tx>>()
assert<Same<Public.Settings, Source.Settings>>()
assert<Same<typeof Public.defaultSettings, typeof Source.defaultSettings>>()
assert<Same<typeof Public.monthOf, typeof Source.monthOf>>()
assert<Same<Public.MonthSummary, Source.MonthSummary>>()
assert<Same<typeof Public.summarize, typeof Source.summarize>>()
assert<Same<typeof Public.walletBalances, typeof Source.walletBalances>>()
assert<Same<typeof Public.lastMonths, typeof Source.lastMonths>>()
assert<Same<Public.ReceiptGuess, Source.ReceiptGuess>>()
assert<Same<typeof Public.parseAmount, typeof Source.parseAmount>>()
assert<Same<typeof Public.parseReceipt, typeof Source.parseReceipt>>()

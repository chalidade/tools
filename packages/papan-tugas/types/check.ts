// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Priority, Source.Priority>>()
assert<Same<Public.CardType, Source.CardType>>()
assert<Same<Public.Column, Source.Column>>()
assert<Same<Public.Label, Source.Label>>()
assert<Same<Public.Board, Source.Board>>()
assert<Same<Public.CheckItem, Source.CheckItem>>()
assert<Same<Public.Card, Source.Card>>()
assert<Same<typeof Public.newBoard, typeof Source.newBoard>>()
assert<Same<typeof Public.prefixFrom, typeof Source.prefixFrom>>()
assert<Same<typeof Public.code, typeof Source.code>>()
assert<Same<typeof Public.byRank, typeof Source.byRank>>()
assert<Same<typeof Public.rankBetween, typeof Source.rankBetween>>()
assert<Same<typeof Public.nextNum, typeof Source.nextNum>>()
assert<Same<typeof Public.isOverdue, typeof Source.isOverdue>>()
assert<Same<Public.Filter, Source.Filter>>()
assert<Same<typeof Public.emptyFilter, typeof Source.emptyFilter>>()
assert<Same<typeof Public.matches, typeof Source.matches>>()

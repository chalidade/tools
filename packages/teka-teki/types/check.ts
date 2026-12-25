// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<Public.Grid, Source.Grid>>()
assert<Same<typeof Public.countSolutions, typeof Source.countSolutions>>()
assert<Same<Public.Level, Source.Level>>()
assert<Same<typeof Public.sudoku, typeof Source.sudoku>>()
assert<Same<Public.WordSearch, Source.WordSearch>>()
assert<Same<typeof Public.wordSearch, typeof Source.wordSearch>>()
assert<Same<Public.Entry, Source.Entry>>()
assert<Same<Public.Crossword, Source.Crossword>>()
assert<Same<typeof Public.crossword, typeof Source.crossword>>()

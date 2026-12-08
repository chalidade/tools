// Compile-time guard: the hand-written public types (index.d.ts) must match
// the real source. `tsc --noEmit -p .` in the build fails if they drift.

import type * as Public from './index'
import type * as Source from '../src/index'

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false
const assert = <T extends true>() => undefined as unknown as T

assert<Same<typeof Public.TEAM_COLORS, typeof Source.TEAM_COLORS>>()
assert<Same<typeof Public.MAX_TEAMS, typeof Source.MAX_TEAMS>>()
assert<Same<Public.Team, Source.Team>>()
assert<Same<Public.Board, Source.Board>>()
assert<Same<typeof Public.newTeam, typeof Source.newTeam>>()
assert<Same<typeof Public.freshBoard, typeof Source.freshBoard>>()
assert<Same<typeof Public.restoreBoard, typeof Source.restoreBoard>>()
assert<Same<typeof Public.addPoints, typeof Source.addPoints>>()
assert<Same<typeof Public.winSet, typeof Source.winSet>>()
assert<Same<typeof Public.resetScores, typeof Source.resetScores>>()
assert<Same<typeof Public.leaders, typeof Source.leaders>>()
assert<Same<typeof Public.shownSeconds, typeof Source.shownSeconds>>()
assert<Same<typeof Public.clock, typeof Source.clock>>()

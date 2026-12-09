// Public types of @chalidade/papan-skor. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const TEAM_COLORS: string[];
export declare const MAX_TEAMS = 6;
export interface Team {
    name: string;
    color: string;
    score: number;
    sets: number;
}
export interface Board {
    teams: Team[];
    /** Timer length in seconds; 0 = stopwatch. */
    limit: number;
    /** Seconds on the clock when last stopped. */
    elapsed: number;
    round: number;
}
/** A team named `<label> A`, `<label> B`, … by its position. */
export declare const newTeam: (index: number, label?: string) => Team;
/** Two teams at 0, stopwatch, round 1. */
export declare const freshBoard: (label?: string) => Board;
/** A saved board merged over a fresh one, or the fresh one when it is not a board. */
export declare function restoreBoard(saved: unknown, label?: string): Board;
/** Adds `delta` points to team `i`; a score never goes below 0. */
export declare const addPoints: (teams: Team[], i: number, delta: number) => Team[];
/** Team `i` wins the set: it gets a set, every score goes back to 0. */
export declare const winSet: (teams: Team[], i: number) => Team[];
/** Same teams, scores and sets back to 0. */
export declare const resetScores: (teams: Team[]) => Team[];
/** Indexes of the teams with the highest score (none while everyone is at 0). */
export declare function leaders(teams: Team[]): number[];
/** What the clock shows: time left on a countdown, else time elapsed. */
export declare const shownSeconds: (limit: number, elapsed: number) => number;
/** `mm:ss`. */
export declare const clock: (s: number) => string;

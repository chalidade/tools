// Public types of @chalidade/kebiasaan. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export interface Habit {
    id: string;
    createdAt: number;
    name: string;
    freq: 'daily' | 'weekly';
    /** Times per week for weekly habits. */
    perWeek: number;
    /** Days marked done. */
    days: string[];
    /** "HH:MM" reminder, or ''. */
    remind: string;
}
/** Current streak: days in a row (daily) or weeks that met the target (weekly). A day or week still open does not break it. */
export declare function streak(h: Habit, today: string): number;
export declare function longestStreak(h: Habit): number;
/** Share of the last `n` days marked (daily) or of weeks that met the target (weekly), 0–1. */
export declare function rate(h: Habit, today: string, n?: number): number;
/** A grid of weeks (columns, oldest first) × Monday..Sunday (rows); null for days in the future. */
export declare function heatmap(days: string[], today: string, weeks?: number): (boolean | null)[][];
export declare const toggleDay: (days: string[], iso: string) => string[];
/** Pages in the standard Madinah mushaf (604) the Indonesian Mushaf Standar follows closely enough for planning. */
export declare const QURAN_PAGES = 604;
export declare const juzOfPage: (page: number) => number;
export interface Khatam {
    id: string;
    createdAt: number;
    /** How many complete readings to finish. */
    times: number;
    /** First day of the plan. */
    start: string;
    target: string;
    /** Pages already read before the plan started. */
    before: number;
    log: {
        date: string;
        pages: number;
    }[];
}
export declare function khatamStats(k: Khatam, today: string): {
    total: number;
    read: number;
    left: number;
    daysLeft: number;
    perDay: number;
    perSalat: number;
    pace: number;
    eta: string | null;
    onTrack: boolean;
    currentPage: number;
    currentJuz: number;
};

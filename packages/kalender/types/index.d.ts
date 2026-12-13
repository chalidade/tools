// Public types of @chalidade/kalender. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/** Public holidays and joint leave (cuti bersama) per year, from the SKB 3 Menteri in holidays.json. */
export interface Day {
    date: string;
    name: string;
    kind: 'libur' | 'cuti';
}
export declare const YEARS: number[];
export declare function daysOff(year: number): Day[];
export interface Stretch {
    from: string;
    to: string;
    days: number;
    /** Holidays and joint leave inside the stretch. */
    names: string[];
}
/**
 * Long weekends: runs of 3+ days off in a row (weekends, holidays and, when
 * withCuti, joint leave) that contain at least one holiday or leave day.
 */
export declare function longWeekends(year: number, withCuti: boolean): Stretch[];
export interface Bridge {
    /** The working day to take as leave. */
    date: string;
    /** Days off in a row with that one day of leave. */
    days: number;
    from: string;
    to: string;
    names: string[];
}
/** "Hari kejepit": one working day between days off; taking it as leave joins them. */
export declare function bridgeDays(year: number, withCuti: boolean): Bridge[];
/** A holiday's name in English (the decree's names are Indonesian). */
export declare function holidayName(name: string, en: boolean): string;
/** "Jumat, 1 Januari" / "Friday, 1 January" without Intl, so static pages read the same everywhere. */
export declare function longDate(s: string, en?: boolean): string;
/** Plain-text lists for the static pages' FAQ (read by search engines without JavaScript). */
export declare function holidayListText(year: number, kind: Day['kind'], en?: boolean): string;
export declare function longWeekendText(year: number, en?: boolean): string;
export declare function bridgeText(year: number, en?: boolean): string;

// Public types of @chalidade/statistik-kecelakaan-kerja. They mirror the tool's source;
// types/check.ts fails the build if they drift.

export declare const FATAL_DAYS = 6000;
export interface Rates {
    /** Lost-time injuries (fatalities included) per million hours; also LTIFR. */
    fr: number;
    /** Days charged per million hours. */
    sr: number;
    /** Average days charged per lost-time injury. */
    asr: number;
    /** Recordable cases per 200,000 hours (OSHA). */
    trir: number;
    /** Recordable cases per million hours. */
    trifr: number;
    /** All injuries, first aid included, per million hours. */
    aifr: number;
    recordable: number;
    charged: number;
}
/** Null without hours. `days` leaves out fatalities, which are charged here. */
export declare function rates(hours: number, lti: number, fac: number, rwc: number, mtc: number, fatal: number, days: number): Rates | null;

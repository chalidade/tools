// Public types of @chalidade/imsakiyah. They mirror the tool's source;
// types/check.ts fails the build if they drift.

/**
 * Start of Ramadan as announced or predicted for Indonesia. The government's
 * date is set at the sidang isbat the evening before, so until then it is the
 * MABIMS prediction (BRIN); Muhammadiyah publishes its calendar in advance.
 * Idul Fitri 1448 H is 10 March 2027 in the SKB 3 Menteri (government) and
 * 9 March 2027 for Muhammadiyah, hence 30 and 29 days.
 * Checked 2026-12-05.
 */
export interface RamadanYear {
    hijri: number;
    /** 1 Ramadan, YYYY-MM-DD. */
    start: string;
    days: {
        pemerintah: number;
        muhammadiyah: number;
    };
}
export declare const RAMADAN: RamadanYear[];
export type Version = keyof RamadanYear['days'];
/** The Ramadan that is running now or comes next (the last one on record otherwise). */
export declare function currentRamadan(todayISO: string): RamadanYear;
export declare function addDaysISO(iso: string, n: number): string;

export interface Place {
    lat: number;
    lng: number;
    /** Hours ahead of UTC at the place (7 = WIB). */
    tz: number;
}
export type PrayerKey = 'imsak' | 'subuh' | 'terbit' | 'dhuha' | 'zuhur' | 'asar' | 'maghrib' | 'isya';
/** Times as minutes after local midnight; null when the sun never reaches that angle. */
export type PrayerTimes = Record<PrayerKey, number | null>;
/**
 * A calculation method. The default is Kemenag RI; the presets in METHODS
 * cover the conventions used elsewhere, so mosques outside Indonesia can
 * match their local timetable.
 */
export interface Method {
  /** Sun depression for Fajr, degrees below the horizon. */
  fajr: number
  /** Sun depression for Isha, degrees below the horizon (ignored when ishaMinutes is set). */
  isha: number
  /** Isha a fixed number of minutes after Maghrib (Umm al-Qura). */
  ishaMinutes?: number
  /** Asr shadow length: 1 (Shafi'i, Maliki, Hanbali) or 2 (Hanafi). Default 1. */
  asr?: 1 | 2
  /** Safety margin in minutes added to each time. Default 0. */
  ihtiyat?: number
}
/** Prayer times for a calendar day (y, m 1–12, d) at a place; the method defaults to Kemenag RI. */
export declare function prayerTimes(y: number, m: number, d: number, p: Place, method?: Method): PrayerTimes;
/** "04:07" for minutes after midnight (rounded to the nearest minute). */
export declare function clock(min: number | null): string;

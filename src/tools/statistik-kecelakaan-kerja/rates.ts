// Injury rates. FR, SR and LTIFR per 1,000,000 hours worked (ANSI Z16.1, the
// basis Indonesian SMK3 reports and Kemnaker use); TRIR per 200,000 hours
// (US OSHA, 100 full-time workers for a year) and per 1,000,000. A fatality
// or permanent total disability is charged 6,000 days.

export const FATAL_DAYS = 6000

export interface Rates {
  /** Lost-time injuries (fatalities included) per million hours; also LTIFR. */
  fr: number
  /** Days charged per million hours. */
  sr: number
  /** Average days charged per lost-time injury. */
  asr: number
  /** Recordable cases per 200,000 hours (OSHA). */
  trir: number
  /** Recordable cases per million hours. */
  trifr: number
  /** All injuries, first aid included, per million hours. */
  aifr: number
  recordable: number
  charged: number
}

/** Null without hours. `days` leaves out fatalities, which are charged here. */
export function rates(hours: number, lti: number, fac: number, rwc: number, mtc: number, fatal: number, days: number): Rates | null {
  if (!(hours > 0)) return null
  const lostTime = lti + fatal
  const recordable = lostTime + rwc + mtc
  const charged = days + fatal * FATAL_DAYS
  return {
    fr: (lostTime * 1e6) / hours,
    sr: (charged * 1e6) / hours,
    asr: lostTime ? charged / lostTime : 0,
    trir: (recordable * 2e5) / hours,
    trifr: (recordable * 1e6) / hours,
    aifr: ((recordable + fac) * 1e6) / hours,
    recordable,
    charged,
  }
}

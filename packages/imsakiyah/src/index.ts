// The headless API. The source lives with the site (src/tools/imsakiyah/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  RAMADAN,
  currentRamadan,
  addDaysISO,
  type RamadanYear,
  type Version,
} from '@/tools/imsakiyah/ramadan'
export {
  prayerTimes,
  clock,
  type Method,
  type Place,
  type PrayerKey,
  type PrayerTimes,
} from '@/tools/jadwal-sholat/prayer'

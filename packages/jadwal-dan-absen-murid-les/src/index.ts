// The headless API. The source lives with the site (src/tools/jadwal-dan-absen-murid-les/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  blank,
  used,
  remaining,
  setMark,
  DAYS,
  iso,
  dayOf,
  scheduled,
  monthSummary,
  type Status,
  type Slot,
  type Student,
  type Mark,
  type LesData,
} from '@/tools/jadwal-dan-absen-murid-les/les'

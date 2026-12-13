// The headless API. The source lives with the site (src/tools/kalender-cetak/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  SUPPORTED_YEARS,
  daysInMonth,
  yearHolidays,
  monthCells,
  monthGrid,
  isRed,
  MONTHS,
  WEEKDAYS,
  type Cell,
  type Extras,
} from '@/tools/kalender-cetak/calendar'
export {
  buildCalendarPdf,
  type PdfOpts,
} from '@/tools/kalender-cetak/pdf'

// The headless API. The source lives with the site (src/tools/stopwatch/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  NEW_WATCH,
  elapsed,
  startWatch,
  pauseWatch,
  lapWatch,
  splits,
  remaining,
  newCountdown,
  runCountdown,
  pauseCountdown,
  resetCountdown,
  addTime,
  parseDuration,
  type Watch,
  type Countdown,
} from '@/tools/stopwatch/timers'

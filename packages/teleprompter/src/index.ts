// The headless API. The source lives with the site (src/tools/teleprompter/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  PROMPTER_DEFAULTS,
  SPEED_MIN,
  SPEED_MAX,
  SPEED_STEP,
  restoreSettings,
  clampSpeed,
  wordCount,
  advance,
  scrollMinutes,
  type PrompterSettings,
} from '@/tools/teleprompter/prompter'

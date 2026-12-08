// Teleprompter settings and scrolling math, without React. Teleprompter.tsx
// and the package's headless API share it.

export interface PrompterSettings {
  text: string
  /** Scroll speed in CSS pixels per second. */
  speed: number
  /** Font size in CSS pixels. */
  size: number
  /** Side margin in percent of the screen width. */
  margin: number
  /** Flip the text left-right for a beam-splitter glass. */
  mirror: boolean
}

export const PROMPTER_DEFAULTS: PrompterSettings = { text: '', speed: 40, size: 48, margin: 12, mirror: false }
export const SPEED_MIN = 5
export const SPEED_MAX = 300
export const SPEED_STEP = 5

/** Saved settings merged over the defaults, or the defaults when they are not settings. */
export function restoreSettings(saved: unknown): PrompterSettings {
  const s = saved as Partial<PrompterSettings> | null
  if (s && typeof s === 'object' && typeof s.text === 'string') return { ...PROMPTER_DEFAULTS, ...s }
  return PROMPTER_DEFAULTS
}

export const clampSpeed = (speed: number) => Math.min(SPEED_MAX, Math.max(SPEED_MIN, speed))

export function wordCount(text: string): number {
  const s = text.trim()
  return s ? s.split(/\s+/).length : 0
}

/**
 * The scroll position after `dt` seconds. Driven by frame time, so the speed
 * is the same on 60 and 120 Hz screens; a long gap (a background tab) counts
 * as at most 0.1 s, so the text never jumps.
 */
export const advance = (pos: number, speed: number, dt: number) => pos + speed * Math.min(0.1, Math.max(0, dt))

/** Whole minutes to scroll `scrollPx` pixels at `speed` px/s. */
export const scrollMinutes = (scrollPx: number, speed: number) => (speed > 0 ? Math.round(scrollPx / speed / 60) : 0)

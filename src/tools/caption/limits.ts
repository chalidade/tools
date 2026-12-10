// Caption limits per network, from their help pages. Checked 2026-12-11.
// Instagram allows at most 5 hashtags per post since December 2025.

export interface Limit {
  id: string
  name: string
  /** Hard limit in characters. */
  max: number
  /** Shown before "more" / "see more" (about). */
  fold?: number
  hashtags?: number
}

export const LIMITS_CHECKED = '2026-12-11'

export const LIMITS: Limit[] = [
  { id: 'ig', name: 'Instagram', max: 2200, fold: 125, hashtags: 5 },
  { id: 'tiktok', name: 'TikTok', max: 4000 },
  { id: 'x', name: 'X', max: 280 },
  { id: 'threads', name: 'Threads', max: 500 },
  { id: 'linkedin', name: 'LinkedIn', max: 3000, fold: 210 },
  { id: 'yt-title', name: 'YouTube (judul / title)', max: 100 },
  { id: 'yt-desc', name: 'YouTube (deskripsi / description)', max: 5000, fold: 157 },
  { id: 'facebook', name: 'Facebook', max: 63206, fold: 480 },
]

/**
 * Characters as the networks count them: user-perceived characters (an emoji
 * with modifiers is one). X counts emoji and CJK as two; close enough here.
 */
export function countChars(s: string) {
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => { segment: (s: string) => Iterable<unknown> } }).Segmenter
  if (Seg) return Array.from(new Seg(undefined, { granularity: 'grapheme' }).segment(s)).length
  return Array.from(s).length
}

export const hashtagsIn = (s: string) => s.match(/(^|\s)#[\p{L}\p{N}_]+/gu)?.length ?? 0
export const mentionsIn = (s: string) => s.match(/(^|\s)@[\w.]+/g)?.length ?? 0
export const wordsIn = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

/**
 * Instagram drops empty lines; a line holding only an invisible Braille blank
 * (U+2800) survives, so the spacing stays as typed.
 */
export const keepBlankLines = (s: string) => s.replace(/\r/g, '').replace(/^[ \t]*$/gm, '⠀')

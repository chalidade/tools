// The headless API. The source lives with the site (src/tools/add-music/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  addMusic,
  type AddMusicOptions,
} from '@/tools/add-music/add-music'
export {
  FADE_SECONDS,
  type MixOptions,
} from '@/tools/add-music/mix'
export {
  UnsupportedMediaError,
  NoEncoderError,
  hasWebCodecs,
  probeMedia,
  isCanceled,
  type MediaInfo,
} from '@/lib/media'

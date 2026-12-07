// The headless API. The source lives with the site (src/tools/convert-video/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  OUTPUTS,
  targetSize,
  canCopy,
  TooBigError,
  convertVideo,
  type VideoOut,
  type Resolution,
  type Quality,
} from '@/tools/convert-video/convert'
export {
  UnsupportedMediaError,
  NoEncoderError,
  hasWebCodecs,
  probeMedia,
  isCanceled,
  type MediaInfo,
} from '@/lib/media'

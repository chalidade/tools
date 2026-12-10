// The headless API. The source lives with the site (src/tools/edit-video/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  ASPECTS,
  rotated,
  outputSize,
  placeFrame,
  editVideo,
  type ClipItem,
  type Rotate,
  type Aspect,
  type EditOptions,
} from '@/tools/edit-video/edit'
export {
  UnsupportedMediaError,
  NoEncoderError,
  hasWebCodecs,
  probeMedia,
  isCanceled,
  type MediaInfo,
} from '@/lib/media'

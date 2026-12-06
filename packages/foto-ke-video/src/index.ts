// The headless API. The source lives with the site (src/tools/foto-ke-video/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  drawFrame,
  decodeSong,
  songLength,
  makeSlideshow,
  type SlideshowJob,
} from '@/tools/foto-ke-video/render'
export {
  SIZES,
  totalSeconds,
  effectiveFade,
  layersAt,
  coverSource,
  songFrame,
  gainAt,
  type RatioId,
  type Options,
  type Layer,
} from '@/tools/foto-ke-video/timeline'
export {
  UnreadableImageError,
  decodeImage,
  type DecodedImage,
} from '@/lib/image'
export {
  NoEncoderError,
  hasWebCodecs,
} from '@/lib/media'

// The headless API. The source lives with the site (src/tools/status-wa/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  LIMITS,
  MAX_BYTES,
  planSegments,
  videoBitrateFor,
  statusSize,
  cutSegment,
  type Limit,
} from '@/tools/status-wa/split'
export {
  UnsupportedMediaError,
  NoEncoderError,
  hasWebCodecs,
  probeMedia,
  isCanceled,
  type MediaInfo,
} from '@/lib/media'

// The headless API. The source lives with the site (src/tools/compress-gif/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  hasImageDecoder,
  compressGif,
  type GifOptions,
  type GifResult,
} from '@/tools/compress-gif/gif'

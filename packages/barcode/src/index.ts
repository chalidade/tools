// The headless API. The source lives with the site (src/tools/barcode/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  TYPES,
  checkDigit,
  code128Values,
  encodeBarcode,
  drawBarcode,
  drawingToSvg,
  parseLines,
  type BarcodeType,
  type EncodeError,
  type Encoded,
  type EncodeResult,
  type DrawOpts,
  type Drawing,
} from '@/tools/barcode/barcode'

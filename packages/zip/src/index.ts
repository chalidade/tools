// The headless API. The source lives with the site (src/tools/zip/),
// so the tool on toowl.my.id and this package are the same code.

export {
  safePath,
  filePath,
  uniquePaths,
  createZip,
  type ZipEntry,
} from '@/tools/zip/zip'

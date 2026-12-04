// The headless API. The source lives with the site (src/tools/zip/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  safePath,
  filePath,
  uniquePaths,
  createZip,
  type ZipEntry,
} from '@/tools/zip/zip'

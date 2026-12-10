// The headless API. The source lives with the site (src/tools/batch-rename/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  cleanName,
  splitName,
  newName,
  renameAll,
  parseExifDate,
  type RenameInput,
  type RenameOptions,
} from '@/tools/batch-rename/rename'

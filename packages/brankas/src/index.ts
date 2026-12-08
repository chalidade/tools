// The headless API. The source lives with the site (src/tools/brankas/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  ITERATIONS,
  MAX_FILE,
  BadPasswordError,
  BadBackupError,
  deriveKey,
  createVault,
  unlockVault,
  sealItem,
  openItem,
  buildBackup,
  parseBackup,
  type Meta,
  type Sealed,
  type Record,
  type Item,
} from '@/tools/brankas/vault'

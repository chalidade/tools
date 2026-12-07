// The headless API. The source lives with the site (src/tools/encrypt-file/),
// so the tool on lab.covatom.com and this package are the same code.

export {
  ITERATIONS,
  BadPasswordError,
  NotEncryptedError,
  encryptBytes,
  hasMagic,
  isEncrypted,
  decryptBytes,
} from '@/tools/encrypt-file/crypto'

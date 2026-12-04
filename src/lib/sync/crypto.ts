// The sync key and what is derived from it. One random 32-byte key is all a
// device needs to join; it travels only in the pairing link's #fragment (never
// sent to any server). From it (HKDF-SHA-256) come:
//   space — which mailbox on the relay (not secret from the relay)
//   token — proves to the relay that a device may read/write that mailbox
//   aes   — AES-GCM key for every record (the relay never sees it)
//   mac   — HMAC key that turns record names into opaque ids

const enc = new TextEncoder()
const dec = new TextDecoder()

export function b64url(bytes: Uint8Array) {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function fromB64url(s: string) {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4))
  return Uint8Array.from(bin, (c) => c.charCodeAt(0))
}

export interface SyncKeys {
  /** The shareable secret (base64url of 32 bytes). */
  secret: string
  space: string
  token: string
  aes: CryptoKey
  mac: CryptoKey
}

export const newSecret = () => b64url(crypto.getRandomValues(new Uint8Array(32)))

export const isSecret = (s: string) => /^[A-Za-z0-9_-]{43}$/.test(s)

export async function deriveKeys(secret: string): Promise<SyncKeys> {
  const raw = fromB64url(secret)
  const base = await crypto.subtle.importKey('raw', raw, 'HKDF', false, ['deriveBits', 'deriveKey'])
  const info = (s: string) => ({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('toowl-sync-v1'), info: enc.encode(s) })
  const bits = async (s: string, n: number) => new Uint8Array(await crypto.subtle.deriveBits(info(s), base, n * 8))
  const space = b64url(await bits('space', 16))
  const token = b64url(await bits('token', 32))
  const aes = await crypto.subtle.deriveKey(info('aes'), base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
  const mac = await crypto.subtle.deriveKey(info('mac'), base, { name: 'HMAC', hash: 'SHA-256', length: 256 }, false, ['sign'])
  return { secret, space, token, aes, mac }
}

/** Opaque, stable relay id for a record name. */
export async function opaqueId(keys: SyncKeys, name: string) {
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', keys.mac, enc.encode(name)))
  return b64url(sig.slice(0, 24))
}

export async function seal(keys: SyncKeys, k: string, value: unknown) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(k) }, keys.aes, enc.encode(JSON.stringify(value))))
  const out = new Uint8Array(iv.length + ct.length)
  out.set(iv)
  out.set(ct, iv.length)
  return b64url(out)
}

/** Throws if the ciphertext was not made with this key for this id. */
export async function open<T>(keys: SyncKeys, k: string, c: string): Promise<T> {
  const bytes = fromB64url(c)
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12), additionalData: enc.encode(k) }, keys.aes, bytes.slice(12))
  return JSON.parse(dec.decode(pt)) as T
}

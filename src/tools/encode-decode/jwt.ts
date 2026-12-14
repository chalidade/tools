// JWT signature check with Web Crypto: HS/RS/PS/ES 256-384-512. Keys never leave the page.
import { tr } from '@/lib/i18n'

export const ALGS = ['HS256', 'HS384', 'HS512', 'RS256', 'RS384', 'RS512', 'PS256', 'PS384', 'PS512', 'ES256', 'ES384', 'ES512'] as const

const HASH: Record<string, string> = { '256': 'SHA-256', '384': 'SHA-384', '512': 'SHA-512' }
const CURVE: Record<string, string> = { ES256: 'P-256', ES384: 'P-384', ES512: 'P-521' }

export function b64urlBytes(s: string): Uint8Array<ArrayBuffer> {
  const b = s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')
  const bin = atob(b)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

function pemBytes(pem: string, label: RegExp): Uint8Array<ArrayBuffer> | null {
  const m = new RegExp(`-----BEGIN ${label.source}-----([\\s\\S]*?)-----END ${label.source}-----`).exec(pem)
  if (!m) return null
  const bin = atob(m[1].replace(/\s+/g, ''))
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export interface VerifyResult {
  ok: boolean
  /** a reason when the check could not be made at all */
  problem?: string
}

/** `key` is the shared secret (HS*), or a PEM public key / JWK (RS*, PS*, ES*). */
export async function verifyJwt(signingInput: string, signature: string, alg: string, key: string): Promise<VerifyResult> {
  if (!(ALGS as readonly string[]).includes(alg)) {
    return { ok: false, problem: tr(`Algoritma "${alg}" tidak didukung di sini.`, `The algorithm "${alg}" is not supported here.`) }
  }
  if (!key.trim()) return { ok: false, problem: tr('Isi secret atau kunci publik dulu.', 'Enter the secret or public key first.') }
  const enc = new TextEncoder()
  const data = enc.encode(signingInput)
  let sig: Uint8Array<ArrayBuffer>
  try {
    sig = b64urlBytes(signature)
  } catch {
    return { ok: false, problem: tr('Bagian tanda tangan bukan base64url.', 'The signature is not base64url.') }
  }
  const bits = HASH[alg.slice(2)]
  try {
    if (alg.startsWith('HS')) {
      const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: bits }, false, ['verify'])
      return { ok: await crypto.subtle.verify('HMAC', k, sig, data) }
    }
    const family = alg.startsWith('ES') ? { name: 'ECDSA', namedCurve: CURVE[alg] } : alg.startsWith('PS') ? { name: 'RSA-PSS', hash: bits } : { name: 'RSASSA-PKCS1-v1_5', hash: bits }
    let k: CryptoKey
    const trimmed = key.trim()
    if (trimmed.startsWith('{')) {
      const jwk = JSON.parse(trimmed) as JsonWebKey
      k = await crypto.subtle.importKey('jwk', { ...jwk, alg: undefined, use: undefined, key_ops: undefined }, family, false, ['verify'])
    } else {
      if (/-----BEGIN (RSA )?PRIVATE KEY-----/.test(trimmed)) return { ok: false, problem: tr('Itu kunci privat. Tempel kunci publik saja.', 'That is a private key. Paste the public key only.') }
      if (/BEGIN CERTIFICATE/.test(trimmed)) return { ok: false, problem: tr('Sertifikat belum didukung: tempel kunci publik (BEGIN PUBLIC KEY) atau JWK.', 'Certificates are not supported: paste the public key (BEGIN PUBLIC KEY) or a JWK.') }
      if (/BEGIN RSA PUBLIC KEY/.test(trimmed)) return { ok: false, problem: tr('Format PKCS#1 belum didukung. Ubah ke "BEGIN PUBLIC KEY" (openssl rsa -RSAPublicKey_in -pubout).', 'PKCS#1 is not supported. Convert to "BEGIN PUBLIC KEY" (openssl rsa -RSAPublicKey_in -pubout).') }
      const der = pemBytes(trimmed, /PUBLIC KEY/)
      if (!der) return { ok: false, problem: tr('Kunci publik harus berupa PEM "BEGIN PUBLIC KEY" atau JWK.', 'The public key must be a "BEGIN PUBLIC KEY" PEM or a JWK.') }
      k = await crypto.subtle.importKey('spki', der, family, false, ['verify'])
    }
    const alg2 = alg.startsWith('ES') ? { name: 'ECDSA', hash: bits } : alg.startsWith('PS') ? { name: 'RSA-PSS', saltLength: Number(alg.slice(2)) / 8 } : { name: 'RSASSA-PKCS1-v1_5' }
    return { ok: await crypto.subtle.verify(alg2, k, sig, data) }
  } catch (e) {
    return { ok: false, problem: tr('Kunci tidak bisa dibaca untuk algoritma ini: ', 'The key cannot be used with this algorithm: ') + (e instanceof Error ? e.message : String(e)) }
  }
}

/** "3 menit lagi" / "2 jam yang lalu" */
export function relative(ms: number): string {
  const abs = Math.abs(ms)
  const units: [number, string, string][] = [
    [86400000 * 365, 'tahun', 'year'],
    [86400000 * 30, 'bulan', 'month'],
    [86400000, 'hari', 'day'],
    [3600000, 'jam', 'hour'],
    [60000, 'menit', 'minute'],
    [1000, 'detik', 'second'],
  ]
  const u = units.find(([s]) => abs >= s) ?? units[units.length - 1]
  const n = Math.floor(abs / u[0])
  const en = `${n} ${u[2]}${n === 1 ? '' : 's'}`
  return ms >= 0 ? tr(`${n} ${u[1]} lagi`, `in ${en}`) : tr(`${n} ${u[1]} yang lalu`, `${en} ago`)
}

export const CLAIMS: Record<string, [string, string]> = {
  iss: ['Issuer: siapa yang menerbitkan token', 'Issuer: who issued the token'],
  sub: ['Subject: pemilik token (biasanya ID pengguna)', 'Subject: who the token is about (usually a user ID)'],
  aud: ['Audience: untuk siapa token ini ditujukan', 'Audience: who the token is meant for'],
  exp: ['Expiration: waktu kedaluwarsa', 'Expiration time'],
  nbf: ['Not before: belum berlaku sebelum waktu ini', 'Not before: invalid until this time'],
  iat: ['Issued at: waktu penerbitan', 'Issued at'],
  jti: ['JWT ID: pengenal unik token', 'JWT ID: unique token identifier'],
  scope: ['Scope: izin yang diberikan', 'Scope: granted permissions'],
  roles: ['Peran pengguna', 'User roles'],
  email: ['Email pengguna', 'User email'],
  name: ['Nama pengguna', 'User name'],
  nonce: ['Nonce (OpenID Connect)', 'Nonce (OpenID Connect)'],
  azp: ['Authorized party (klien)', 'Authorized party (client)'],
}

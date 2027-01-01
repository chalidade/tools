// The counselling notes are kept as one AES-256-GCM sealed JSON blob in
// localStorage; the key comes from the counsellor's password through
// PBKDF2-SHA-256 (brankas/vault's deriveKey), so the notes are unreadable
// without it — also to anyone who opens the browser's storage.

import { BadPasswordError, deriveKey } from '@/tools/brankas/vault'

export { BadPasswordError }
export const STORE = 'toowl-catatan-konseling'
const ITER = 310_000
const CHECK = 'toowl-konseling-v1'

interface Box { v: 1; salt: string; iter: number; iv: string; ct: string }
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u))
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

export interface Session { id: string; date: string; kind: string; area: string; problem: string; action: string; follow: string; status: 'open' | 'done' }
export interface Student { id: string; name: string; kelas: string; sessions: Session[] }
export interface Book { check: string; students: Student[] }

export interface Unlocked { key: CryptoKey; salt: Uint8Array; iter: number }

export const hasBook = () => !!localStorage.getItem(STORE)

export async function createBook(password: string): Promise<Unlocked> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const u = { key: await deriveKey(password, salt, ITER), salt, iter: ITER }
  await saveBook(u, { check: CHECK, students: [] })
  return u
}

async function sealText(u: Unlocked, text: string): Promise<Box> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource }, u.key, new TextEncoder().encode(text) as BufferSource))
  return { v: 1, salt: b64(u.salt), iter: u.iter, iv: b64(iv), ct: b64(ct) }
}

export async function saveBook(u: Unlocked, book: Book) {
  localStorage.setItem(STORE, JSON.stringify(await sealText(u, JSON.stringify({ ...book, check: CHECK }))))
}

/** Opens a sealed box (from storage or a backup file) with the password. */
export async function openBox(raw: string, password: string): Promise<{ u: Unlocked; book: Book }> {
  let box: Box
  try { box = JSON.parse(raw) } catch { throw new BadPasswordError() }
  const salt = unb64(box.salt)
  const key = await deriveKey(password, salt, box.iter)
  let text: string
  try {
    text = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) as BufferSource }, key, unb64(box.ct) as BufferSource))
  } catch { throw new BadPasswordError() }
  const book = JSON.parse(text) as Book
  if (book.check !== CHECK) throw new BadPasswordError()
  return { u: { key, salt, iter: box.iter }, book }
}

export const sealedBackup = () => localStorage.getItem(STORE) ?? ''

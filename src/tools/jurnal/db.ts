// IndexedDB for the journal: only the public salt and ciphertext are stored.
import type { Meta, Record } from '../brankas/vault'

const DB = 'toowl-jurnal'

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => {
      r.result.createObjectStore('meta')
      r.result.createObjectStore('entries', { keyPath: 'id' })
    }
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error)
  })
}

async function run<T>(stores: string[], mode: IDBTransactionMode, fn: (tx: IDBTransaction) => IDBRequest | void): Promise<T> {
  const db = await open()
  return new Promise<T>((res, rej) => {
    const tx = db.transaction(stores, mode)
    const req = fn(tx)
    tx.oncomplete = () => {
      db.close()
      res((req ? req.result : undefined) as T)
    }
    tx.onerror = tx.onabort = () => {
      db.close()
      rej(tx.error)
    }
  })
}

export const getMeta = () => run<Meta | undefined>(['meta'], 'readonly', (tx) => tx.objectStore('meta').get('meta'))
export const getRecords = () => run<Record[]>(['entries'], 'readonly', (tx) => tx.objectStore('entries').getAll())
export const putRecord = (r: Record) => run<void>(['entries'], 'readwrite', (tx) => tx.objectStore('entries').put(r))
export const deleteRecord = (id: string) => run<void>(['entries'], 'readwrite', (tx) => tx.objectStore('entries').delete(id))
export const replaceAll = (meta: Meta, records: Record[]) =>
  run<void>(['meta', 'entries'], 'readwrite', (tx) => {
    tx.objectStore('meta').put(meta, 'meta')
    const s = tx.objectStore('entries')
    s.clear()
    records.forEach((r) => s.put(r))
  })
export const wipe = () =>
  run<void>(['meta', 'entries'], 'readwrite', (tx) => {
    tx.objectStore('meta').clear()
    tx.objectStore('entries').clear()
  })

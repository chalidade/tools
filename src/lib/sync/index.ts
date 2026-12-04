import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { getSyncState, listRecords, onCollection, onSyncState, writeRecords } from './engine'

export { enableSync, joinSync, leaveSync, pairingLink, syncNow, getSyncState, type SyncState } from './engine'
export { isSecret } from './crypto'

/** A synced collection of JSON values keyed by id. */
export function collection<T>(col: string) {
  return {
    list: async () => (await listRecords<T>(col)).map((r) => r.v),
    put: (id: string, v: T) => writeRecords(col, [{ id, v }]),
    putMany: (items: { id: string; v: T }[]) => writeRecords(col, items),
    remove: (...ids: string[]) =>
      writeRecords(
        col,
        ids.map((id) => ({ id, del: true })),
      ),
    subscribe: (fn: () => void) => onCollection(col, fn),
  }
}

/** Live list of a collection's values; re-reads whenever a write or a sync touches it. */
export function useCollection<T>(col: string): [T[], boolean, () => Promise<void>] {
  const [items, setItems] = useState<T[]>([])
  const [loaded, setLoaded] = useState(false)
  const reload = useCallback(async () => {
    setItems((await listRecords<T>(col)).map((r) => r.v))
    setLoaded(true)
  }, [col])
  useEffect(() => {
    void reload()
    return onCollection(col, () => void reload())
  }, [col, reload])
  return [items, loaded, reload]
}

export const useSyncState = () => useSyncExternalStore(onSyncState, getSyncState)

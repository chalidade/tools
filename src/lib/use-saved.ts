import { useEffect, useState } from 'react'

// useState that is kept in localStorage on this device, for tools whose
// inputs should still be there on the next visit (a cost estimate, a week of
// attendance). `fix` merges a stored value onto the defaults, so an older
// saved shape never breaks the tool. Nothing leaves the browser.

export function useSaved<T>(key: string, initial: () => T, fix?: (stored: unknown, blank: T) => T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw) {
        const parsed = JSON.parse(raw)
        const blank = initial()
        if (fix) return fix(parsed, blank)
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && blank && typeof blank === 'object' && !Array.isArray(blank)) return { ...blank, ...parsed }
        return parsed as T
      }
    } catch {
      /* storage blocked or bad JSON */
    }
    return initial()
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage blocked */
    }
  }, [key, value])
  return [value, setValue] as const
}

/** A short random id for list rows. */
export const rowId = () => Math.random().toString(36).slice(2, 10)

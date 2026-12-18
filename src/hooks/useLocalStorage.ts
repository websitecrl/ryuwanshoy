'use client'

import { useCallback, useSyncExternalStore } from 'react'

// 'storage' fires in other tabs on its own; same-tab writes dispatch it by hand
function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange)
  return () => window.removeEventListener('storage', onChange)
}

/**
 * read() builds a string from localStorage. Strings compare by value, so an
 * unchanged read never re-renders. undefined = server or hydration (not read yet).
 */
export function useLocalStorageSnapshot(read: () => string | null): string | null | undefined {
  return useSyncExternalStore(
    subscribe,
    () => {
      try { return read() } catch { return null }
    },
    () => undefined
  )
}

/** one key's raw value; undefined until the browser is read */
export function useLocalStorageItem(key: string): string | null | undefined {
  const read = useCallback(() => localStorage.getItem(key), [key])
  return useLocalStorageSnapshot(read)
}

/** remove + tell this tab's readers */
export function removeLocalItem(key: string) {
  try { localStorage.removeItem(key) } catch {}
  window.dispatchEvent(new Event('storage'))
}

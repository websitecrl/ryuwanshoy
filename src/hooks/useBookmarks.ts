'use client'

import { useMemo } from 'react'
import { BOOKMARKS_KEY } from '@/lib/bookmarks'
import { useLocalStorageItem } from './useLocalStorage'

/**
 * { [seriesId]: true } from this browser, live across components and tabs.
 * undefined = not read yet (server/hydration): callers render nothing or "not bookmarked".
 */
export function useBookmarkMap(): Record<string, boolean> | undefined {
  const raw = useLocalStorageItem(BOOKMARKS_KEY)
  return useMemo(() => {
    // not read yet -> callers hide; never saved -> no bookmarks
    if (raw === undefined) return undefined
    if (raw === null) return {}
    try {
      const parsed: unknown = JSON.parse(raw)
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {}
    } catch {
      // corrupted -> treat as none (readers check === true)
      return {}
    }
  }, [raw])
}

'use client'

import { useMemo } from 'react'
import { BOOKMARKS_KEY, parseBookmarkMap } from '@/lib/bookmarks'
import { useLocalStorageItem } from './useLocalStorage'

/**
 * { [seriesId]: true } from this browser, live across components and tabs.
 * undefined = not read yet (server/hydration): callers render nothing or "not bookmarked".
 */
export function useBookmarkMap(): Record<string, boolean> | undefined {
  const raw = useLocalStorageItem(BOOKMARKS_KEY)
  // not read yet -> callers hide
  return useMemo(() => (raw === undefined ? undefined : parseBookmarkMap(raw)), [raw])
}

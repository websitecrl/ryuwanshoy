'use client'

import { useEffect, useMemo } from 'react'
import type { ReadingProgress } from '@/types/reader'
import { removeLocalItem, useLocalStorageItem } from './useLocalStorage'

// shared by SeriesHeader, ContinueReadingBar, ChapterList; ReaderShell writes it
export const progressKey = (seriesId: string) => `reading-progress-${seriesId}`

function parseProgress(raw: string | null | undefined, chapterIds: string[]): ReadingProgress | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as ReadingProgress
    if (typeof parsed.chapterNumber !== 'number' || typeof parsed.chapterId !== 'string') return null
    // chapter gone -> no Continue
    return chapterIds.includes(parsed.chapterId) ? parsed : null
  } catch {
    return null
  }
}

/** null = nothing saved, not read yet, or stale (stale entries are removed) */
export function useReadingProgress(seriesId: string, chapterIds: string[]): ReadingProgress | null {
  const key = progressKey(seriesId)
  const raw = useLocalStorageItem(key)
  const progress = useMemo(() => parseProgress(raw, chapterIds), [raw, chapterIds])

  // bad shape or unpublished chapter -> drop it
  useEffect(() => {
    if (raw && !progress) removeLocalItem(key)
  }, [raw, progress, key])

  return progress
}

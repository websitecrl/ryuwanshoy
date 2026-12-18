'use client'

import { useMemo } from 'react'
import { TOKEN_STORE } from '@/lib/comment-tokens'
import { useLocalStorageItem } from './useLocalStorage'

/** ids of comments posted from this browser (they have an edit token); empty until read */
export function useOwnCommentIds(): Set<string> {
  const raw = useLocalStorageItem(TOKEN_STORE)
  return useMemo(() => {
    try {
      return new Set(Object.keys(raw ? (JSON.parse(raw) as Record<string, string>) : {}))
    } catch {
      return new Set<string>()
    }
  }, [raw])
}

// { [seriesId]: true } in this browser. never rename the key
export const BOOKMARKS_KEY = 'ryu.bookmarks.series'

/** stored string -> map. never saved, corrupted, "null" or an array -> {} (readers check === true) */
export function parseBookmarkMap(raw: string | null): Record<string, boolean> {
  if (raw === null) return {}
  try {
    const parsed: unknown = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, boolean>)
      : {}
  } catch {
    return {}
  }
}

/** {} on the server or when unreadable */
export function getBookmarkMap(): Record<string, boolean> {
  if (typeof window === 'undefined') return {}
  try {
    return parseBookmarkMap(localStorage.getItem(BOOKMARKS_KEY))
  } catch {
    return {}
  }
}

/** save -> same-page storage event -> NavLink, Grid, SeriesHeader update */
export function saveBookmarkMap(map: Record<string, boolean>) {
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(map))
    window.dispatchEvent(new Event('storage'))
  } catch {}
}

/** remove -> delete the entry (readers check === true) */
export function setSeriesBookmarked(seriesId: string, bookmarked: boolean) {
  const map = getBookmarkMap()
  if (bookmarked) map[seriesId] = true
  else delete map[seriesId]
  saveBookmarkMap(map)
}

'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Bookmark, Share2, Bell, BookOpen, RotateCcw } from 'lucide-react'
import { timeAgo } from '@/lib/time'
import type { Tables } from '@/types/database'
import type { ReadingProgress } from '@/types/reader'
import { getBookmarkMap, setSeriesBookmarked } from '@/lib/bookmarks'

type Props = {
  series: Tables<'series'>
  totalPages: number
  lastPublishedAt: string | null
  firstChapterNumber: number
  /** published chapter ids; anything else is stale */
  chapterIds: string[]
}

// key reading-progress-{seriesId} (shared with ContinueReadingBar, ChapterList)
function getReadingProgress(seriesId: string, chapterIds: string[]): ReadingProgress | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(`reading-progress-${seriesId}`)
    if (!raw) return null

    const parsed = JSON.parse(raw) as ReadingProgress
    if (typeof parsed.chapterNumber !== 'number' || typeof parsed.chapterId !== 'string') {
      return null
    }
    // chapter gone -> no Continue
    if (!chapterIds.includes(parsed.chapterId)) {
      localStorage.removeItem(`reading-progress-${seriesId}`)
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export default function SeriesHeader({
  series,
  lastPublishedAt,
  firstChapterNumber,
  chapterIds,
}: Props) {
  const [bookmarked, setBookmarked] = useState(false)
  const [copied, setCopied] = useState(false)
  const [progress, setProgress] = useState<ReadingProgress | null>(null)

  useEffect(() => {
    const map = getBookmarkMap()
    setBookmarked(map[series.id] === true)
  }, [series.id])

  useEffect(() => {
    setProgress(getReadingProgress(series.id, chapterIds))
  }, [series.id, chapterIds])

  function handleRestart() {
    try {
      localStorage.removeItem(`reading-progress-${series.id}`)
    } catch {}
    setProgress(null)
  }

  function toggleBookmark() {
    const next = !bookmarked
    // also updates BookmarksNavLink/BookmarksGrid
    setSeriesBookmarked(series.id, next)
    setBookmarked(next)
  }

  async function handleShare() {
    const url = window.location.href
    if (navigator.share) {
      await navigator.share({ title: series.title, url })
    } else {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const genres = series.genre
    ? series.genre.split(',').map(g => g.trim()).filter(Boolean)
    : []

  const updatedLabel = timeAgo(lastPublishedAt)
  const startHref = `/comics/${series.slug}/${firstChapterNumber}`

  const hasProgress = progress !== null
  const continueHref = progress
    ? progress.currentPage && progress.currentPage > 1
      ? `/comics/${series.slug}/${progress.chapterNumber}?page=${progress.currentPage}`
      : `/comics/${series.slug}/${progress.chapterNumber}`
    : startHref
  const ctaHref = hasProgress ? continueHref : startHref
  const ctaLabel = hasProgress ? `CONTINUE CH. ${progress!.chapterNumber}` : 'START READING'

  return (
    <div className="mx-auto max-w-5xl px-4 pt-6 pb-8 sm:px-6 sm:pt-12 sm:pb-12">
      {/* mobile: cover + title side by side, buttons full width below.
          sm+: cover spans both rows; info and buttons centre on it */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-5 sm:gap-x-8 sm:gap-y-6">

        <div
          className="ryu-panel relative w-28 aspect-[460/640] overflow-hidden
                     sm:row-span-2 sm:w-44 md:w-52"
        >
          {series.cover_image ? (
            <Image
              src={series.cover_image}
              alt={`${series.title} cover`}
              fill
              sizes="(min-width: 768px) 208px, (min-width: 640px) 176px, 112px"
              className="object-contain"
              priority
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="px-2 text-center text-xs text-ryu-text-3">No Cover</span>
            </div>
          )}
        </div>

        <div className="min-w-0 sm:self-end">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {updatedLabel && (
              <span className="rounded-full bg-ryu-primary px-2.5 py-0.5 text-xs font-bold tracking-wide text-ryu-on-primary">
                {updatedLabel}
              </span>
            )}

            <span className="rounded-full bg-ryu-accent-deep px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-ryu-on-accent">
              {series.status === 'completed'
                ? 'Completed'
                : series.status === 'hiatus'
                ? 'Hiatus'
                : 'Ongoing'}
            </span>

            {genres.map(genre => (
              <span
                key={genre}
                className="rounded-full border border-ryu-border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-ryu-text-2"
              >
                {genre}
              </span>
            ))}
          </div>

          <h1 className="font-comic text-3xl leading-none text-ryu-text wrap-anywhere sm:text-5xl md:text-6xl">
            {series.title}
          </h1>
        </div>

        <div className="col-span-2 grid grid-cols-2 gap-3 text-sm sm:col-span-1 sm:col-start-2 sm:flex sm:flex-wrap sm:items-center sm:self-start">
          <div className="col-span-2 flex gap-3">
            <Link href={ctaHref} className="ryu-button grow sm:grow-0">
              <BookOpen size={16} />
              {ctaLabel}
            </Link>

            {hasProgress && (
              <Link
                href={startHref}
                onClick={handleRestart}
                aria-label="Restart from Chapter 1"
                title="Restart from Chapter 1"
                className="ryu-button ryu-button--paper"
              >
                <RotateCcw size={16} />
              </Link>
            )}
          </div>

          <button
            onClick={toggleBookmark}
            aria-pressed={bookmarked}
            className={`ryu-button ${bookmarked ? 'ryu-button--yellow' : 'ryu-button--paper'}`}
          >
            <Bookmark size={16} fill={bookmarked ? 'currentColor' : 'none'} />
            BOOKMARK
          </button>

          <button onClick={handleShare} className="ryu-button ryu-button--paper uppercase">
            <Share2 size={16} />
            {copied ? 'Copied!' : 'Share'}
          </button>

          {process.env.NEXT_PUBLIC_EARLY_ACCESS_ENABLED === 'true' && (
            <Link
              href="/early-access"
              className="col-span-2 flex items-center justify-center gap-2 rounded-full border
                         border-ryu-ink px-4 py-2.5 font-semibold text-ryu-text
                         transition-colors hover:bg-ryu-surface-3"
            >
              <Bell size={16} />
              SUBSCRIBE
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

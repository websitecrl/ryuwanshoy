'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Bookmark, BookImage } from 'lucide-react'
import type { Database } from '@/types/database'
import { getBookmarkMap, setSeriesBookmarked } from '@/lib/bookmarks'

type Series = Database['public']['Tables']['series']['Row']

interface SeriesCardProps {
  series: Series
  chapterCount: number
  /** position in a list -> the card rises in that many steps after the first (globals.css, .motion-rise) */
  riseIndex?: number
}

export default function SeriesCard({ series, chapterCount, riseIndex = 0 }: SeriesCardProps) {
  const [bookmarked, setBookmarked] = useState(false)

  useEffect(() => {
    setBookmarked(getBookmarkMap()[series.id] === true)
  }, [series.id])

  function toggleBookmark() {
    const next = !bookmarked
    setSeriesBookmarked(series.id, next)
    setBookmarked(next)
  }

  const chapterLabel = chapterCount === 1 ? '1 chapter' : `${chapterCount} chapters`
  const statusLabel = series.status === 'ongoing' ? 'Ongoing' : series.status === 'hiatus' ? 'Hiatus' : 'Completed'
  const metaLine = [series.genre, statusLabel, chapterLabel].filter(Boolean).join(' · ')

  // bookmark button next to the link, not inside (no button in a link)
  return (
    <div
      className="motion-card motion-rise group relative flex flex-col rounded-2xl overflow-hidden border-2 shadow-[2px_3px_var(--ryu-ink)]"
      style={{
        borderColor: 'var(--ryu-ink)',
        backgroundColor: 'var(--ryu-surface-1)',
        '--rise-i': riseIndex,
      } as React.CSSProperties}
    >
    <Link href={`/comics/${series.slug}`} className="flex flex-1 flex-col gap-0">
      <div
        className="relative overflow-hidden border-b-2 border-ryu-ink"
        style={{ aspectRatio: '460/640', backgroundColor: 'var(--ryu-surface-3)' }}
      >
        {series.cover_image ? (
          <Image
            src={series.cover_image}
            alt={series.title}
            fill
            className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <BookImage size={32} strokeWidth={1.5} style={{ color: 'var(--ryu-text-3)' }} />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 p-3">
        <p
          className="text-base font-semibold leading-snug line-clamp-2"
          style={{
            color: 'var(--ryu-text)',
            fontFamily: "var(--font-fredoka), sans-serif",
          }}
        >
          {series.title}
        </p>

        {/* age pill = warning */}
        {series.min_age != null && series.min_age > 0 && (
          <div className="flex items-center">
            <span
              className="text-[10px] uppercase tracking-wide rounded-full px-2 py-0.5"
              style={{
                fontFamily: "var(--font-fredoka), sans-serif",
                fontWeight: 600,
                letterSpacing: '0.02em',
                background: series.min_age === 18 ? 'var(--ryu-primary)' : 'var(--ryu-accent-deep)',
                color: 'var(--ryu-on-accent)',
              }}
            >
              {series.min_age}+
            </span>
          </div>
        )}

        <p
          className="text-xs font-medium"
          style={{
            color: 'var(--ryu-text-2)',
            fontFamily: "var(--font-fredoka), sans-serif",
          }}
        >
          {metaLine}
        </p>
      </div>
    </Link>

      <button
        type="button"
        onClick={toggleBookmark}
        aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark series'}
        aria-pressed={bookmarked}
        className="absolute right-2 top-2 z-10 grid size-11 place-items-center rounded-xl border-2 border-ryu-on-accent bg-[var(--ryu-paper)] text-ryu-on-accent shadow-[1px_2px_var(--ryu-on-accent)] hover:bg-ryu-accent aria-pressed:bg-ryu-accent-deep"
      >
        <Bookmark
          size={19}
          fill={bookmarked ? 'currentColor' : 'none'}
          strokeWidth={2}
        />
      </button>
    </div>
  )
}

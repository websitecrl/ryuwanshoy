'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Palette,
  Star,
  Sparkle,
  Pause,
  Play,
} from 'lucide-react'
import { useMaxAge } from '@/hooks/useSavedAge'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { fitsAge } from '@/lib/age'
import SiteLogo from '@/components/shared/SiteLogo'
import styles from './ComicBook.module.css'

type HeroSlide = {
  id: string
  headline: string | null
  banner_image: string | null
  series: { title: string; slug: string; min_age: number | null } | null
  chapter: { id: string; chapter_number: number } | null
}

type Release = {
  id: string
  title: string | null
  chapter_number: number
  series: { title: string; slug: string; cover_image: string | null } | null
}

type Props = { slides: HeroSlide[]; siteName: string; latest?: Release }

// links here use prefetch={false}: the carousel swaps them on a timer, and an
// open tab would preload every slide again each 5 minutes (docs/caching.md)
function ComicBook({ release, href }: { release: Release; href: string }) {
  const cover = release.series?.cover_image
  const [failed, setFailed] = useState(false)
  return (
    <Link
      className={styles.stage}
      href={href}
      prefetch={false}
      aria-label={`Read ${release.series?.title}, chapter ${release.chapter_number}`}
    >
      <Sparkle
        className={`${styles.sparkle} left-[12%] top-[30%] size-[10%]`}
        fill="var(--ryu-paper)"
        strokeWidth={1.5}
      />
      <Sparkle
        className={`${styles.sparkle} right-[13%] bottom-[24%] size-[8%] [animation-delay:-1.3s]`}
        fill="var(--ryu-paper)"
        strokeWidth={1.5}
      />
      <div className={styles.volume}>
        {/* "new!" sticker slapped on the cover's top corner; tilts with the book */}
        <span aria-hidden="true" className={styles.sticker}>
          <span className="font-comic">!!</span>
        </span>
        <div className={styles.cover}>
          {cover && !failed ? (
            <Image src={cover} fill priority alt="" onError={() => setFailed(true)} />
          ) : (
            <SiteLogo className="aspect-square w-2/3" />
          )}
          <span className={styles.number}>Ch. {release.chapter_number}</span>
        </div>
      </div>
    </Link>
  )
}

export default function HeroBanner({ slides, siteName, latest }: Props) {
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const reducedMotion = useReducedMotion()
  const maxAge = useMaxAge()
  const visibleSlides = slides.filter((s) => fitsAge(s.series?.min_age, maxAge))
  const count = visibleSlides.length + (latest ? 1 : 0)
  const current = count ? idx % count : 0
  const release = current === 0 ? latest : undefined
  const slide = release ? undefined : visibleSlides[latest ? current - 1 : current]

  useEffect(() => {
    if (count <= 1 || paused || hovered || reducedMotion) return
    const timer = setInterval(() => setIdx((i) => (i + 1) % count), 6500)
    return () => clearInterval(timer)
  }, [count, paused, hovered, reducedMotion])

  const series = release?.series ?? slide?.series
  const chapter = release ?? slide?.chapter
  const href = series
    ? `/comics/${series.slug}${chapter ? '/' + chapter.chapter_number : ''}`
    : '/comics'
  const headline = release?.title ?? slide?.headline

  const visuals = [
    ...(latest
      ? [
          {
            key: latest.id,
            node: (
              <ComicBook
                release={latest}
                href={
                  latest.series
                    ? `/comics/${latest.series.slug}/${latest.chapter_number}`
                    : '/comics'
                }
              />
            ),
          },
        ]
      : []),
    ...visibleSlides.map((s, i) => ({
      key: s.id,
      node: s.banner_image ? (
        <Image
          src={s.banner_image}
          alt={s.headline ?? s.series?.title ?? ''}
          fill
          priority={!latest && i === 0}
          className="bg-ryu-on-primary object-contain"
        />
      ) : (
        <SiteLogo className="size-36 -rotate-6 shadow-[4px_5px_var(--ryu-on-primary)]" />
      ),
    })),
  ]

  return (
    <section
      aria-label="Featured comics"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHovered(true)
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => {
        if (event.target.matches(':focus-visible')) setPaused(true)
      }}
      className="ryu-panel relative grid overflow-hidden md:grid-cols-2"
    >
      <div className="flex min-w-0 flex-col items-center justify-center gap-4 p-5 pb-7 text-center sm:gap-5 md:items-start md:p-[clamp(1.75rem,4vw,4rem)] md:text-left">
        <span className="flex -rotate-2 items-center gap-2 rounded-lg bg-ryu-on-primary px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-ryu-accent-deep">
          <Star size={14} fill="currentColor" />
          {release ? 'Latest release' : slide ? 'Featured' : 'Original comics & art'}
        </span>
        <h1 className="font-comic max-w-full text-[clamp(2.25rem,5.5vw,5.5rem)] leading-none tracking-tight [overflow-wrap:anywhere] [text-shadow:2px_3px_var(--ryu-primary)]">
          {series?.title || headline || siteName}
        </h1>
        {series && (chapter || headline) && (
          <p className="max-w-full text-lg text-ryu-text-2 wrap-anywhere sm:text-xl">
            {chapter && <strong>Chapter {chapter.chapter_number}</strong>}
            {chapter && headline && ' · '}
            {headline}
          </p>
        )}
        <div className="mt-1 flex flex-wrap max-sm:[&>a]:w-full justify-center gap-3 text-sm sm:gap-4 sm:text-base md:justify-start">
          <Link href={href} prefetch={false} className="ryu-button group">
            <BookOpen size={18} />
            {series ? (chapter ? 'Read now' : 'View series') : 'Browse comics'}
            <ArrowRight size={17} className="motion-safe:group-hover:translate-x-1" />
          </Link>
          {release && series && (
            <Link
              href={`/comics/${series.slug}`}
              prefetch={false}
              className="ryu-button ryu-button--yellow"
            >
              View series
            </Link>
          )}
          {!slide && !release && (
            <Link href="/posts" className="ryu-button ryu-button--yellow">
              <Palette size={18} /> Illustrations
            </Link>
          )}
        </div>
        {count > 1 && (
          <div className="flex items-center gap-3 text-sm font-semibold tabular-nums">
            <button
              className="ryu-button ryu-button--paper"
              aria-label="Previous slide"
              onClick={() => setIdx((current + count - 1) % count)}
            >
              <ChevronLeft size={17} />
            </button>
            <span aria-live="polite">
              {current + 1} / {count}
            </span>
            <button
              className="ryu-button ryu-button--paper"
              aria-label="Next slide"
              onClick={() => setIdx((current + 1) % count)}
            >
              <ChevronRight size={17} />
            </button>
            {!reducedMotion && (
              <button
                className="grid size-11 place-items-center rounded-full hover:bg-ryu-primary-soft"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
              >
                {paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
            )}
          </div>
        )}
      </div>
      <div className="ryu-burst relative order-first flex h-[clamp(14rem,55vw,19rem)] items-center justify-center overflow-hidden border-b-2 border-ryu-ink md:order-last md:h-auto md:min-h-[clamp(19rem,29vw,28rem)] md:border-b-0 md:border-l-2">
        {/* every slide stays mounted and cross-fades, so a change never
            flashes a blank or half-loaded frame */}
        {visuals.map(({ key, node }, i) => (
          <div
            key={key}
            inert={i !== current}
            className={`absolute inset-0 grid place-items-center transition-opacity duration-500 ease-out motion-reduce:transition-none ${
              i === current ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {node}
          </div>
        ))}
        {!count && (
          <SiteLogo className="size-36 -rotate-6 shadow-[4px_5px_var(--ryu-on-primary)]" />
        )}
      </div>
    </section>
  )
}

'use client'

import SiteLogo from '@/components/shared/SiteLogo'
import HeroBanner from '@/components/reader/HeroBanner'
import ContinueReading from '@/components/reader/ContinueReading'
import PreviewShelf from '@/components/reader/PreviewShelf'
import Link from 'next/link'
import { Heart } from 'lucide-react'
import SocialLinks from '@/components/shared/SocialLinks'
import { useMaxAge } from '@/hooks/useSavedAge'
import { fitsAge } from '@/lib/age'

type HeroSlide = {
  id: string
  headline: string | null
  banner_image: string | null
  is_visible: boolean | null
  order_index: number
  series: { title: string; slug: string; min_age: number | null } | null
  chapter: { id: string; chapter_number: number } | null
}

type Chapter = {
  id: string
  title: string | null
  chapter_number: number
  is_early_access: boolean | null
  published_at: string | null
  series: { title: string; slug: string; cover_image: string | null; min_age: number | null } | null
}

type Post = {
  id: string
  title: string | null
  image_url: string
  post_type: string | null
  created_at: string | null
}

type Settings = {
  site_title: string | null
  creator_name: string | null
  site_description: string | null
  facebook_url: string | null
  instagram_url: string | null
  twitter_url: string | null
  tiktok_url: string | null
  youtube_url: string | null
} | null

type Props = {
  initialHeroSlides: HeroSlide[]
  initialChapters: Chapter[]
  initialPosts: Post[]
  settings: Settings
}

export default function HomeClient({
  initialHeroSlides,
  initialChapters,
  initialPosts,
  settings,
}: Props) {
  // all ages -> saved age once read
  const maxAge = useMaxAge()

  const creatorName = settings?.creator_name ?? 'Ryu'
  const siteDescription =
    settings?.site_description ?? 'Original comics and art by a Filipino creator.'
  const visibleChapters = initialChapters.filter(
    (ch) => ch.series && fitsAge(ch.series.min_age, maxAge)
  )

  const releases = visibleChapters.flatMap(({ id, title, chapter_number, series }) =>
    series
      ? [
          {
            id,
            href: `/comics/${series.slug}/${chapter_number}`,
            title: series.title,
            label: `Chapter ${chapter_number}`,
            image: series.cover_image,
            detail: title,
          },
        ]
      : []
  )
  const illustrations = initialPosts.slice(0, 3).map((post) => ({
    id: post.id,
    href: '/posts',
    title: post.title || 'Illustration',
    label: post.post_type
      ? post.post_type.charAt(0).toUpperCase() + post.post_type.slice(1)
      : 'Art',
    image: post.image_url,
    detail:
      post.created_at &&
      new Date(post.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
  }))

  return (
    <div className="reader-container">
      <div className="flex flex-col gap-8 pt-6 pb-12 sm:gap-10 sm:pt-8">
        <HeroBanner
          latest={visibleChapters[0]}
          slides={initialHeroSlides}
          siteName={settings?.site_title ?? 'Ryuwanshoy'}
        />
        <ContinueReading />
        <div className={`grid gap-8 ${releases.length <= 3 ? 'md:grid-cols-2' : ''}`}>
          <PreviewShelf items={releases} comics />
          <PreviewShelf items={illustrations} />
        </div>
        <section className="flex flex-col gap-5 rounded-2xl border-2 border-ryu-border bg-ryu-surface-1 p-6 md:flex-row md:items-center md:gap-8">
          <SiteLogo className="size-16" />
          <div className="min-w-0 flex-1">
            <h2 className="font-comic text-xl">About {creatorName}</h2>
            <p className="mt-1 mb-4 max-w-2xl text-ryu-text-2">{siteDescription}</p>
            <SocialLinks
              facebookUrl={settings?.facebook_url}
              instagramUrl={settings?.instagram_url}
              twitterUrl={settings?.twitter_url}
              tiktokUrl={settings?.tiktok_url}
              youtubeUrl={settings?.youtube_url}
            />
          </div>
          <Link href="/donate" className="ryu-button ryu-button--yellow">
            <Heart size={17} /> Support the work
          </Link>
        </section>
      </div>
    </div>
  )
}

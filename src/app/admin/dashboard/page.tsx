import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { CalendarDays, ExternalLink, PanelsTopLeft } from 'lucide-react'
import HeroBannerManager from '@/components/admin/HeroBannerManager'
import DashboardContent from '@/components/admin/DashboardContent'
import DashboardQuickCreate from '@/components/admin/DashboardQuickCreate'
import NotificationBell from '@/components/admin/NotificationBell'

async function getDashboardData() {
  const supabase = await createClient()

  const [seriesRes, draftsRes, draftSeriesRes] = await Promise.all([
    supabase
      .from('series')
      // published only -> drafts go to the Drafts box
      .select('id, title, slug, genre, status, cover_image, created_at')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('chapters')
      .select(
        `
        id,
        title,
        chapter_number,
        created_at,
        series:series_id ( title, slug )
      `
      )
      .eq('is_draft', true)
      .order('created_at', { ascending: false })
      .limit(5),
    // draft series -> Drafts box
    supabase
      .from('series')
      .select('id, title, created_at')
      .eq('is_published', false)
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  return {
    series: seriesRes.data ?? [],
    drafts: draftsRes.data ?? [],
    draftSeries: draftSeriesRes.data ?? [],
  }
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/admin')

  const { series, drafts, draftSeries } = await getDashboardData()

  return (
    <div className="animate-page-in mx-auto max-w-[1440px] space-y-7 p-4 pb-10 md:p-8">
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="mb-1 flex items-center gap-2 text-sm font-medium text-ryu-text-2">
            <CalendarDays size={16} />
            {new Date().toLocaleDateString('en-PH', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
          <h1 className="font-heading text-3xl tracking-tight sm:text-4xl">Dashboard</h1>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 text-sm font-semibold text-ryu-primary-deep hover:underline lg:flex"
          >
            View reader <ExternalLink size={15} />
          </Link>
          <NotificationBell />
        </div>
      </header>

      <DashboardQuickCreate />

      <section className="ryu-panel min-w-0 p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading flex items-center gap-2 text-xl">
            <PanelsTopLeft size={22} /> Homepage banner
          </h2>
          <a
            href="https://ryuwanshoy.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm font-medium text-ryu-text-2 hover:underline"
          >
            ryuwanshoy.com <ExternalLink size={14} />
          </a>
        </div>
        <HeroBannerManager />
      </section>

      <DashboardContent
        series={series.map((s) => ({
          id: s.id,
          title: s.title,
          slug: s.slug ?? '',
          genre: s.genre,
          status: s.status,
          cover_image: s.cover_image,
        }))}
        drafts={drafts.map((d) => ({
          id: d.id,
          title: d.title,
          chapter_number: d.chapter_number,
          series: d.series as { title: string; slug: string } | null,
        }))}
        draftSeries={draftSeries.map((s) => ({
          id: s.id,
          title: s.title,
        }))}
      />
    </div>
  )
}

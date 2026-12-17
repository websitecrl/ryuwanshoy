import Link from 'next/link'
import { BookOpen, BookMarked, Image, Plus } from 'lucide-react'
import SiteLogo from '@/components/shared/SiteLogo'

const actions = [
  { label: 'New series', icon: BookOpen, href: '/admin/series/new' },
  { label: 'New chapter', icon: BookMarked, href: '/admin/chapters/new' },
  { label: 'New illustration', icon: Image, href: '/admin/posts/new' },
]

export default function DashboardQuickCreate() {
  return (
    <section className="ryu-panel ryu-burst relative overflow-hidden p-5 text-ryu-on-accent sm:p-7">
      <h2 className="font-heading mb-4 text-2xl tracking-tight">Quick create</h2>
      <div className="flex flex-col flex-wrap gap-3 sm:flex-row sm:gap-4">
        {actions.map(({ label, icon: Icon, href }, i) => (
          <Link
            key={href}
            href={href}
            className={`ryu-button group text-sm ${i === 0 ? '' : 'ryu-button--paper'}`}
          >
            <Icon size={18} />
            <span className="flex-1 text-left">{label}</span>
            <Plus
              size={16}
              className="motion-safe:transition-transform motion-safe:group-hover:rotate-90"
            />
          </Link>
        ))}
      </div>
      <div className="pointer-events-none absolute top-1/2 right-10 hidden -translate-y-1/2 xl:block">
        <SiteLogo className="size-24 rotate-12 shadow-[4px_4px_var(--ryu-on-primary)]" />
      </div>
    </section>
  )
}

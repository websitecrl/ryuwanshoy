import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BookImage, Palette, Zap } from 'lucide-react'

type Preview = {
  id: string
  href: string
  title: string
  label: string
  image: string | null
  detail?: string | null
}

export default function PreviewShelf({
  items,
  comics = false,
}: {
  items: Preview[]
  comics?: boolean
}) {
  const title = comics ? 'Latest releases' : 'Illustrations'
  const compact = items.length <= 3

  return (
    <section className="min-w-0">
      <div className="mb-4 flex items-center gap-2.5">
        {/* same ink-outlined orange bolt as the hero's ComicBook */}
        {comics ? (
          <Zap className="shrink-0 text-ryu-on-primary" fill="var(--ryu-primary)" strokeWidth={1.5} />
        ) : (
          <Palette className="shrink-0 text-ryu-primary-deep" />
        )}
        <h2 className="font-comic text-xl sm:text-2xl">{title}</h2>
        <Link
          href={comics ? '/comics' : '/posts'}
          aria-label={`View all ${title.toLowerCase()}`}
          className="group ml-auto flex min-h-11 items-center gap-1 text-sm font-semibold text-ryu-primary-deep hover:underline"
        >
          View all <ArrowRight size={16} className="motion-safe:group-hover:translate-x-1" />
        </Link>
      </div>
      {!items.length && (
        <p className="rounded-2xl border border-dashed border-ryu-border bg-ryu-surface-1 p-7 text-center text-ryu-text-2">
          {comics ? 'No chapters published yet.' : 'No posts yet.'}
        </p>
      )}
      <div
        className={compact ? 'grid gap-4' : 'grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6'}
      >
        {items.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className={`motion-card group flex overflow-hidden rounded-2xl border-2 border-ryu-ink bg-ryu-surface-1 shadow-[2px_3px_var(--ryu-ink)] hover:border-ryu-primary ${compact ? 'items-stretch' : 'flex-col'}`}
          >
            <div
              className={`relative shrink-0 overflow-hidden bg-ryu-surface-3 ${compact ? 'min-h-36 w-[36%] border-r-2' : 'aspect-[3/4] border-b-2'} border-ryu-ink`}
            >
              {item.image ? (
                <Image
                  src={item.image}
                  alt=""
                  fill
                  className={`motion-safe:group-hover:scale-105 ${compact && comics ? 'object-contain' : 'object-cover'}`}
                />
              ) : (
                <BookImage className="m-auto h-full text-ryu-text-2" />
              )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col items-start justify-center gap-2 p-4">
              <span className="max-w-full truncate rounded-md bg-ryu-accent-deep px-2 py-1 text-xs font-semibold text-ryu-on-accent">
                {item.label}
              </span>
              <h3 className="line-clamp-2 max-w-full text-lg font-semibold leading-tight wrap-anywhere">
                {item.title}
              </h3>
              {item.detail && (
                <p className="max-w-full truncate text-sm text-ryu-text-2">{item.detail}</p>
              )}
            </div>
            {compact && (
              <span className="mr-4 hidden size-10 shrink-0 items-center justify-center self-center rounded-full border-2 border-ryu-ink bg-ryu-surface-3 group-hover:bg-ryu-primary group-hover:text-ryu-on-primary min-[400px]:flex">
                <ArrowRight size={19} className="motion-safe:group-hover:translate-x-0.5" />
              </span>
            )}
          </Link>
        ))}
      </div>
    </section>
  )
}

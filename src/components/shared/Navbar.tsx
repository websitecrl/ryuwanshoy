'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Menu, X, Heart, House, BookOpen, Palette, Download } from 'lucide-react'
import Wordmark from './Wordmark'
import SiteLogo from './SiteLogo'
import ThemeToggle from './ThemeToggle'

const navLinks = [
  { label: 'Home', href: '/', icon: House },
  { label: 'Comics', href: '/comics', icon: BookOpen },
  { label: 'Illustrations', href: '/posts', icon: Palette },
  // few readers open it -> no preload (each one costs Worker requests, docs/caching.md)
  { label: 'Install', href: '/install', icon: Download, prefetch: false },
]

type NavbarProps = {
  siteTitle?: string | null
}

export default function Navbar({ siteTitle }: NavbarProps) {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  const links = navLinks.map(({ label, href, icon: Icon, prefetch }) => (
    <Link
      key={href}
      href={href}
      prefetch={prefetch}
      onClick={closeMenu}
      className="ryu-nav-item"
      aria-current={pathname === href || pathname.startsWith(href + '/') ? 'page' : undefined}
    >
      <Icon size={17} /> {label}
    </Link>
  ))
  const support = (
    <Link href="/donate" onClick={closeMenu} className="ryu-button">
      <Heart size={17} fill="currentColor" /> Support
    </Link>
  )

  return (
    <header className="sticky top-0 z-50 h-16 border-b-2 border-ryu-ink bg-ryu-surface-1">
      <div className="reader-container flex h-full items-center justify-between gap-3">
        <Link
          href="/"
          onClick={closeMenu}
          className="font-comic flex min-w-0 items-center gap-2 text-xl lg:text-2xl"
        >
          <SiteLogo className="size-11" />
          <Wordmark title={siteTitle} className="w-40 lg:w-48" />
        </Link>
        <nav className="hidden items-center gap-2 min-[1080px]:flex">{links}</nav>
        <div className="flex shrink-0 items-center gap-2 sm:gap-5">
          <ThemeToggle className="h-11" />
          <div className="hidden min-[1080px]:block">{support}</div>
          <button
            className="flex size-11 items-center justify-center rounded-xl hover:bg-ryu-primary-soft min-[1080px]:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav className="motion-rise flex flex-col gap-3 border-y-2 border-ryu-ink bg-ryu-surface-1 p-5 min-[1080px]:hidden">
          {links}
          {support}
        </nav>
      )}
    </header>
  )
}

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Eye, EyeOff, ArrowRight, AtSign, Lock, ArrowLeft, LoaderCircle } from 'lucide-react'
import Link from 'next/link'
import MovingBackdrop from '@/components/shared/MovingBackdrop'
import Wordmark from '@/components/shared/Wordmark'
import SiteLogo from '@/components/shared/SiteLogo'
import ThemeToggle from '@/components/shared/ThemeToggle'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [shake, setShake] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) router.push('/admin/dashboard')
    })
    const saved = localStorage.getItem('ryu-theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const startDark = saved ? saved === 'dark' : prefersDark
    document.documentElement.classList.toggle('dark', startDark)
  }, [router])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!email || !password) {
      setShake(true)
      setTimeout(() => setShake(false), 420)
      return
    }

    setIsLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError('Invalid email or password.')
      setIsLoading(false)
      setShake(true)
      setTimeout(() => setShake(false), 420)
      return
    }
    router.refresh()
    router.push('/admin/dashboard')
  }

  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center px-5 pt-16 pb-10 motion-reduce:pt-10">
      <MovingBackdrop />
      <div className={`ryu-panel w-full max-w-[460px] ${shake ? 'login-shake' : ''}`}>
        <div className="p-6 sm:p-10">
          <div className="mb-6 flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <SiteLogo className="size-10" />
              <Wordmark className="w-32 sm:w-40" />
            </span>
            <ThemeToggle className="h-11" />
          </div>
          <h1 className="font-heading mb-7 text-2xl leading-tight tracking-tight sm:text-4xl">
            Sign in to your studio
          </h1>
          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold">
                Email
              </label>
              <div className="studio-field">
                <AtSign size={17} />
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hello@ryuwanshoy.com"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between gap-1 text-sm font-semibold">
                <label htmlFor="password">Password</label>
                <Link
                  href="/admin/reset-password"
                  className="text-ryu-primary-deep hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="studio-field">
                <Lock size={17} />
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your admin password"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPw((s) => !s)}
                  className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-ryu-primary-soft"
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            {error && (
              <p role="alert" className="text-sm text-[var(--ryu-danger)]">
                {error}
              </p>
            )}
            <button type="submit" disabled={isLoading} className="ryu-button mt-1">
              {isLoading ? (
                <>
                  <LoaderCircle size={18} className="motion-safe:animate-spin" /> Signing in…
                </>
              ) : (
                <>
                  Sign in to admin <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
          <Link
            href="/"
            className="group mt-7 inline-flex items-center gap-2 text-sm font-medium text-ryu-text-2 hover:text-ryu-primary-deep"
          >
            <ArrowLeft size={16} className="motion-safe:group-hover:-translate-x-1" /> Back to
            reader
          </Link>
        </div>
      </div>
    </main>
  )
}

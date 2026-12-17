'use client'

import { createContext, useContext, useState } from 'react'
import Image from 'next/image'

const LogoContext = createContext<string | null>(null)

export function LogoProvider({ url, children }: { url: string | null; children: React.ReactNode }) {
  return <LogoContext.Provider value={url}>{children}</LogoContext.Provider>
}

export default function SiteLogo({ className }: { className?: string }) {
  const url = useContext(LogoContext)
  const [failed, setFailed] = useState<string | null>(null)

  return (
    <span
      aria-hidden="true"
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--ryu-on-image)] text-ryu-on-primary ${className ?? ''}`}
    >
      {url && failed !== url ? (
        <Image src={url} alt="" fill className="object-contain" onError={() => setFailed(url)} />
      ) : (
        <svg viewBox="0 0 100 100" className="size-full" fill="currentColor">
          <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="5" fill="none" />
          <circle cx="31" cy="42" r="5" />
          <circle cx="31" cy="62" r="5" />
          <path d="M49 26v39" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
          <circle cx="60" cy="55" r="12" stroke="currentColor" strokeWidth="9" fill="none" />
        </svg>
      )}
    </span>
  )
}

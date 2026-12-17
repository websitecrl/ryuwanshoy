'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { saveAge, useSavedAge } from '@/hooks/useSavedAge'

import { ArrowRight, Check, LockKeyhole } from 'lucide-react'
import SiteLogo from './SiteLogo'
import MovingBackdrop from './MovingBackdrop'

const TIERS = [
  { value: 13, num: '13', label: '& below' },
  { value: 16, num: '16–17', label: 'Teen' },
  { value: 18, num: '18', label: '& above' },
]

// page always renders (SEO, previews) -> gate overlay decided in the browser
export default function AgeGate({ children }: { children: React.ReactNode }) {
  const savedAge = useSavedAge()
  const [selected, setSelected] = useState<number | null>(null)
  const pathname = usePathname()

  const showGate = !pathname.startsWith('/admin') && savedAge == null
  // block only when we KNOW no age is saved
  const blockPage = showGate && savedAge === null

  return (
    <>
      {/* contents -> keeps flex layout; inert -> page unreachable */}
      <div style={{ display: 'contents' }} inert={blockPage}>
        {children}
      </div>
      {showGate && <AgeGateDialog selected={selected} onSelect={setSelected} />}
    </>
  )
}

function AgeGateDialog({
  selected,
  onSelect: setSelected,
}: {
  selected: number | null
  onSelect: (age: number) => void
}) {
  function confirm() {
    if (selected === null) return
    saveAge(selected)
  }

  return (
    <div
      className="age-gate fixed inset-0 z-[9999] isolate flex overflow-y-auto bg-ryu-surface-2 px-5 pt-16 pb-8 motion-reduce:pt-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
      aria-describedby="age-hint"
    >
      <MovingBackdrop />
      <div className="ryu-panel m-auto w-full max-w-[510px] overflow-hidden text-center">
        <div className="ryu-burst flex justify-center border-b-2 border-ryu-ink py-5">
          <SiteLogo className="size-[clamp(5rem,14dvh,8rem)] -rotate-6 shadow-[4px_5px_var(--ryu-on-primary)]" />
        </div>
        <div className="px-4 py-6 sm:p-8">
          <h2
            className="font-comic text-[clamp(1.65rem,6vw,2.25rem)] leading-tight"
            id="age-gate-title"
          >
            How old are you?
          </h2>
          <p id="age-hint" className="mt-2 text-ryu-text-2 text-sm sm:text-base">
            Choose your age group to see comics that fit your age.
          </p>
          <div className="my-6 grid grid-cols-3 gap-2 sm:gap-4">
            {TIERS.map((tier) => (
              <button
                type="button"
                key={tier.value}
                aria-pressed={selected === tier.value}
                onClick={() => setSelected(tier.value)}
                className="relative flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-ryu-ink bg-ryu-surface-2 py-5 shadow-[2px_3px_var(--ryu-ink)] hover:bg-ryu-primary-soft aria-pressed:border-ryu-on-accent aria-pressed:bg-ryu-accent-deep aria-pressed:text-ryu-on-accent aria-pressed:shadow-none motion-safe:active:translate-y-0.5"
              >
                {selected === tier.value && (
                  <Check
                    size={21}
                    strokeWidth={3}
                    className="absolute -right-1.5 -top-1.5 rounded-full bg-ryu-on-accent p-1 text-ryu-accent-deep"
                  />
                )}
                <span className="font-comic text-[clamp(1.25rem,6vw,2rem)] leading-none">
                  {tier.num}
                </span>
                <span className="text-xs font-medium sm:text-sm">{tier.label}</span>
              </button>
            ))}
          </div>
          <button
            className="ryu-button w-full min-h-12 text-lg"
            onClick={confirm}
            disabled={selected === null}
          >
            Continue <ArrowRight size={19} />
          </button>
          <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-ryu-text-2">
            <LockKeyhole size={13} /> Your choice is saved on this device.
          </p>
        </div>
      </div>
    </div>
  )
}

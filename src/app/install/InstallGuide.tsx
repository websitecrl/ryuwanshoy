'use client'

import { useState, useSyncExternalStore } from 'react'
import { BatteryFull, Check, Download, EllipsisVertical, ExternalLink, PlusSquare, Share, Signal, Sparkle, Wifi } from 'lucide-react'
import { SiAndroid, SiApple } from 'react-icons/si'
import SiteLogo from '@/components/shared/SiteLogo'
import Wordmark from '@/components/shared/Wordmark'
import styles from './install.module.css'

const guides = {
  android: {
    label: 'Android',
    browser: 'Chrome',
    icon: SiAndroid,
    help: 'https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid',
    steps: [
      ['Open this page in Chrome', 'Tap the three dots next to the address bar.'],
      ['Choose “Install and create shortcut”', 'Some versions call this “Add to Home screen”.'],
      ['Tap “Install”', 'Confirm the prompt. If you only see “Create shortcut”, choose it and tap “Add”.'],
    ],
  },
  ios: {
    label: 'iOS',
    browser: 'Safari',
    icon: SiApple,
    help: 'https://support.apple.com/guide/iphone/turn-a-website-into-an-app-iph42ab2f3a7/ios',
    steps: [
      ['Open this page in Safari', 'Tap Share, or tap the More button (…) and choose Share.'],
      ['Choose “Add to Home Screen”', 'Scroll down in the share menu. If the option is missing, add it under “Edit Actions”.'],
      ['Tap “Add”', 'Turn on “Open as Web App” if shown, then tap Add in the top corner.'],
    ],
  },
}
type Platform = keyof typeof guides

const subscribe = () => () => {}
function devicePlatform(): Platform {
  return /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : 'android'
}

function PhonePreview({ platform, step }: { platform: Platform; step: number }) {
  const ios = platform === 'ios'
  const MenuIcon = ios ? Share : EllipsisVertical
  return (
    <div aria-hidden="true" className={`ryu-burst ${styles.stage}`}>
      <Sparkle className="absolute left-[12%] top-[20%]" size={36} fill="white" />
      <Sparkle className="absolute right-[10%] bottom-[21%]" size={50} fill="white" />
      <div className={styles.phone}>
        <div className="flex items-center gap-1 px-4 pt-2 text-xs font-semibold">
          9:41 <Signal size={14} className="ml-auto" /><Wifi size={14} /><BatteryFull size={17} />
        </div>
        <div key={platform + step} className={styles.screen}>
          {step < 2 && (
            <div className={`flex items-center gap-2 px-3 py-2 ${ios ? 'order-last' : ''}`}>
              <div className="grow rounded-full bg-white p-2 text-center text-sm">ryuwanshoy.com</div>
              <span className={step === 0 ? styles.target : 'p-2'}><MenuIcon size={20} /></span>
            </div>
          )}
          <div className="flex grow flex-col items-center justify-center gap-4">
            <span className={styles.appIcon}><SiteLogo className="size-20" /></span>
            <Wordmark className="w-40" />
            {step === 2 && (
              <span className="flex items-center gap-1 text-sm font-semibold"><Check size={18} /> On your home screen</span>
            )}
          </div>
          {step === 1 && (
            <div className="m-2 rounded-2xl border-2 bg-white p-2">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-current opacity-20" />
              <div className="flex items-center gap-2 rounded-lg bg-ryu-accent-deep p-2 text-sm font-semibold">
                {ios ? <PlusSquare size={18} /> : <Download size={18} />}
                {ios ? 'Add to Home Screen' : 'Install and create shortcut'}
              </div>
            </div>
          )}
        </div>
        <div className="mx-auto mb-2 h-1 w-20 rounded-full bg-current" />
      </div>
    </div>
  )
}

export default function InstallGuide() {
  const device = useSyncExternalStore<Platform>(subscribe, devicePlatform, () => 'android')
  const [selection, setSelection] = useState<Platform>()
  const [step, setStep] = useState(0)
  const platform = selection ?? device
  const guide = guides[platform]

  return (
    <section className="ryu-panel motion-rise grid w-full overflow-hidden md:grid-cols-[42%_1fr]">
      <PhonePreview platform={platform} step={step} />
      <div className="min-w-0 p-5 sm:p-8 lg:p-12">
        <h1 className="font-heading text-3xl tracking-tight sm:text-4xl lg:text-5xl">Install Ryuwanshoy</h1>
        <p className="mt-2 text-ryu-text-2">Open your comics from your home screen in one tap.</p>
        <div className="my-6 flex gap-3" role="group" aria-label="Choose your device">
          {(['android', 'ios'] as const).map(key => {
            const { icon: Icon, label } = guides[key]
            return (
              <button
                key={key}
                type="button"
                aria-pressed={platform === key}
                className={`ryu-button flex-1 ${platform === key ? 'ryu-button--yellow' : 'ryu-button--paper'}`}
                onClick={() => { setSelection(key); setStep(0) }}
              >
                <Icon aria-hidden size={19} /> {label}
              </button>
            )
          })}
        </div>
        <ol className="space-y-2" key={platform}>
          {guide.steps.map(([title, description], index) => (
            <li key={title}>
              <button
                type="button"
                className={styles.step}
                aria-pressed={index === step}
                onClick={() => setStep(index)}
              >
                <span className={styles.number}>{index + 1}</span>
                <span>
                  <strong className="block font-semibold">{title}</strong>
                  <span className="mt-1 block text-sm leading-snug text-ryu-text-2">{description}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <a className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-ryu-primary-deep hover:underline"
           href={guide.help} target="_blank" rel="noopener noreferrer">
          {guide.browser} instructions <ExternalLink size={14} />
        </a>
      </div>
    </section>
  )
}

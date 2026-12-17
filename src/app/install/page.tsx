import type { Metadata } from 'next'
import InstallGuide from './InstallGuide'

export const metadata: Metadata = {
  title: 'Install Ryuwanshoy',
  description: 'Add Ryuwanshoy to your Android or iPhone home screen in three steps.',
}

export default function InstallPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-6 sm:px-8 sm:py-12">
      <InstallGuide />
    </main>
  )
}

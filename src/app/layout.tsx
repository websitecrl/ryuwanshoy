import type { Metadata } from "next";
import { Fredoka } from "next/font/google";
import "./globals.css";
import ConditionalLayout from "@/components/shared/ConditionalLayout";
import { LogoProvider } from '@/components/shared/SiteLogo'
import AgeGate from "@/components/shared/AgeGate";
import { getSettings } from "@/lib/settings";
import { Toaster } from 'sonner'
import { THEME_INIT_SCRIPT } from '@/lib/theme'
import { AGE_INIT_SCRIPT } from '@/lib/age'

// metadataBase -> absolute og:image URLs. a page that sets openGraph replaces this object -> list its images
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ryuwanshoy.com'),
  // file in public/ -> static asset, free. src/app/manifest.ts would run the Worker on every page load
  manifest: '/manifest.webmanifest',
  openGraph: {
    images: [{ url: '/og-default.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/og-default.png'],
  },
}

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export default async function RootLayout({ children,}: Readonly<{
  children: React.ReactNode;
}>) {

  const settings = await getSettings()
  return (
    // theme + age init scripts change <html> before hydration
    <html
      lang="en"
      className={`${fredoka.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: AGE_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <LogoProvider url={settings?.logo_url ?? null}>
          <AgeGate>
            <ConditionalLayout
              siteTitle={settings?.site_title ?? null}
              facebookUrl={settings?.facebook_url ?? null}
              instagramUrl={settings?.instagram_url ?? null}
              twitterUrl={settings?.twitter_url ?? null}
              youtubeUrl={settings?.youtube_url ?? null}
              tiktokUrl={settings?.tiktok_url ?? null}
            >
              {children}
            </ConditionalLayout>
          </AgeGate>
        </LogoProvider>
        <Toaster richColors position="bottom-center" />
      </body>
    </html>
  );
}

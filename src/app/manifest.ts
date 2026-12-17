import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Ryuwanshoy',
    short_name: 'Ryuwanshoy',
    description: 'Read comics and browse illustrations by Ryu.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#FFF8E9',
    theme_color: '#FACC15',
    icons: [
      { src: '/app-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/app-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}

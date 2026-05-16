import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Marcus Vance — Build Skills That Generate Income',
    short_name: 'Marcus Vance',
    description: '1,000 premium courses in digital marketing, funnels, and online business. 12,400+ entrepreneurs trained.',
    start_url: '/',
    display: 'standalone',
    background_color: '#050609',
    theme_color: '#C4963A',
    orientation: 'portrait-primary',
    icons: [
      { src: '/logo.png', sizes: '192x192', type: 'image/png' },
      { src: '/logo.png', sizes: '512x512', type: 'image/png' },
    ],
    categories: ['education', 'business'],
  }
}

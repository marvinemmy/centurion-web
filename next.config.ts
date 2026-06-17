import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./i18n/request.ts')

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net https://analytics.tiktok.com https://snap.licdn.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https: http:",
  "media-src 'self' https://cdn.jsdelivr.net https://marcus-vance-api.onrender.com blob:",
  "frame-src 'self' https://www.youtube.com https://www.google.com",
  "connect-src 'self' https://api.anthropic.com https://*.supabase.co https://www.google-analytics.com https://cdn.jsdelivr.net https://marcus-vance-api.onrender.com https://api.groq.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "upgrade-insecure-requests",
].join('; ')

const securityHeaders = [
  { key: 'X-Content-Type-Options',        value: 'nosniff' },
  { key: 'X-Frame-Options',               value: 'DENY' },
  { key: 'X-XSS-Protection',              value: '1; mode=block' },
  { key: 'Referrer-Policy',               value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy',            value: 'camera=(), microphone=(), geolocation=(), payment=(self)' },
  { key: 'Strict-Transport-Security',     value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'Cross-Origin-Opener-Policy',    value: 'same-origin-allow-popups' },
  { key: 'Cross-Origin-Resource-Policy',  value: 'cross-origin' },
  { key: 'Content-Security-Policy',       value: CSP },
]

const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false,
  compress: true,
  turbopack: {
    root: __dirname,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'marcusvance.com' },
      { protocol: 'https', hostname: '*.hostingersite.com' },
      { protocol: 'http',  hostname: '*.hostingersite.com' },
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'framerusercontent.com' },
    ],
  },
  async headers() {
    return [
      // Security + SEO headers on all routes
      {
        source: '/(.*)',
        headers: [
          ...securityHeaders,
          { key: 'X-Robots-Tag', value: 'index, follow, max-image-preview:large, max-snippet:-1' },
        ],
      },
      // Immutable cache for versioned Next.js static assets (1 year)
      {
        source: '/_next/static/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      // Long cache for public images
      {
        source: '/images/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
        ],
      },
    ]
  },
  async redirects() {
    return [
      { source: '/formations',      destination: '/download', permanent: true },
      { source: '/formations/:p*',  destination: '/download', permanent: true },
      { source: '/register',        destination: '/download', permanent: true },
      { source: '/courses',         destination: '/download', permanent: true },
      { source: '/courses/:p*',     destination: '/download', permanent: true },
      { source: '/podcasts',        destination: '/download', permanent: true },
      { source: '/podcasts/:p*',    destination: '/download', permanent: true },
      { source: '/pricing',         destination: '/download', permanent: true },
      { source: '/contact',         destination: '/download', permanent: true },
      { source: '/login',           destination: '/download', permanent: true },
      { source: '/results',         destination: '/download', permanent: true },
      { source: '/faq',             destination: '/download', permanent: true },
      { source: '/affiliate',       destination: '/download', permanent: true },
    ]
  },
};

export default withNextIntl(nextConfig);

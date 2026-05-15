import type { Metadata } from 'next'

export const SITE_URL  = 'https://marcusvance.com'
export const SITE_NAME = 'Marcus Vance'
export const SITE_HANDLE = '@marcusvance'

interface MetaOpts {
  title: string          // without brand suffix — 40-55 chars
  description: string   // 150-160 chars, verb + benefit + implicit CTA
  path?: string          // e.g. '/courses/funnel-mastery'
  image?: string         // absolute URL preferred; relative resolved from SITE_URL
  type?: 'website' | 'article'
  noindex?: boolean
  publishedTime?: string
  modifiedTime?: string
}

export function buildMeta({
  title,
  description,
  path = '/',
  image = '/images/og-default.jpg',
  type = 'website',
  noindex = false,
  publishedTime,
  modifiedTime,
}: MetaOpts): Metadata {
  const canonical = `${SITE_URL}${path}`
  const img = image.startsWith('http') ? image : `${SITE_URL}${image}`

  return {
    title,
    description,
    metadataBase: new URL(SITE_URL),
    alternates: { canonical },
    openGraph: {
      siteName:    SITE_NAME,
      type:        type === 'article' ? 'article' : 'website',
      title:       `${title} | ${SITE_NAME}`,
      description,
      url:         canonical,
      locale:      'en_US',
      images: [{ url: img, width: 1200, height: 630, alt: title }],
      ...(publishedTime && { publishedTime }),
      ...(modifiedTime  && { modifiedTime }),
    },
    twitter: {
      card:        'summary_large_image',
      site:        SITE_HANDLE,
      creator:     SITE_HANDLE,
      title:       `${title} | ${SITE_NAME}`,
      description,
      images:      [img],
    },
    robots: noindex
      ? { index: false, follow: false }
      : {
          index:  true,
          follow: true,
          googleBot: {
            index:                true,
            follow:               true,
            'max-image-preview':  'large',
            'max-snippet':        -1,
            'max-video-preview':  -1,
          },
        },
    ...(process.env.GOOGLE_SITE_VERIFICATION && {
      verification: {
        google: process.env.GOOGLE_SITE_VERIFICATION,
        ...(process.env.BING_SITE_VERIFICATION && { other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } }),
      },
    }),
  }
}

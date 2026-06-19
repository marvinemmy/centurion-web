import type { Metadata } from "next"
import { Suspense } from 'react'
import Script from 'next/script'
import { headers } from "next/headers"
import { getLocale, getMessages } from 'next-intl/server'
import { NextIntlClientProvider } from 'next-intl'
import { Figtree, IBM_Plex_Mono, Inter } from 'next/font/google'
import Nav from "@/components/Nav"
import Footer from "@/components/Footer"
import SmoothScroll from "@/components/SmoothScroll"
import Cursor from "@/components/Cursor"
import StickyBar from "@/components/StickyBar"
import CookieBanner from "@/components/CookieBanner"
import { getSiteStats }       from "@/lib/site-stats"
import GTMLoader              from "@/components/GTMLoader"
import TrackingProvider       from "@/components/TrackingProvider"
import RefTracker             from "@/components/RefTracker"
import NavigationProgress     from "@/components/NavigationProgress"
import { orgAndWebsite }      from "@/lib/seo/structuredData"
import { rtlLocales }         from "@/i18n/config"
import "./globals.css"

const figtree = Figtree({
  subsets: ['latin'],
  weight: ['300', '400', '600', '700', '800', '900'],
  style: ['normal', 'italic'],
  variable: '--font-figtree',
  display: 'swap',
  preload: true,
})

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  style: ['normal', 'italic'],
  variable: '--font-mono',
  display: 'swap',
  preload: false,
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
  preload: false,
})

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? ''
const SITE   = 'https://marcusvance.com'

export const metadata: Metadata = {
  title: { default: "Marcus Vance — Courses. Podcasts. Intelligence.", template: "%s | Marcus Vance" },
  description: "Download Marcus Vance. 877+ courses, exclusive podcasts, 30+ AI agents. Become a node in the P2P distributed intelligence network powered by ELISE.",
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Marcus Vance',
  },
  metadataBase: new URL(SITE),
  alternates:   { canonical: SITE },
  openGraph: {
    siteName:    "Marcus Vance",
    type:        "website",
    title:       "Marcus Vance — Courses. Podcasts. Intelligence.",
    description: "Download Marcus Vance. Courses, podcasts, and AI agents — all in one app.",
    url:         SITE,
    images: [{ url: `${SITE}/opengraph-image.png`, width: 1200, height: 630, alt: "Marcus Vance — Courses. Podcasts. Intelligence." }],
  },
  twitter: {
    card:        "summary_large_image",
    site:        "@marcusvance",
    creator:     "@marcusvance",
    title:       "Marcus Vance — Courses. Podcasts. Intelligence.",
    description: "Download Marcus Vance. Courses, podcasts, and AI agents — all in one app.",
    images:      [`${SITE}/opengraph-image.png`],
  },
  robots: {
    index:  true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  ...(process.env.GOOGLE_SITE_VERIFICATION && {
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  }),
}

const jsonLd = orgAndWebsite()

const GADS_ID = 'AW-17344143222'
const GA4_ID  = 'G-6GH8EPE9MX'

// Inline Consent Mode v2 init — runs BEFORE any GTM/analytics script
// All defaults denied until user consents
const consentInitScript = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{
  analytics_storage:'denied',
  ad_storage:'denied',
  ad_user_data:'denied',
  ad_personalization:'denied',
  functionality_storage:'denied',
  personalization_storage:'denied',
  wait_for_update:2000,
  region:['EEA','CH','GB']
});
gtag('set','ads_data_redaction',true);
gtag('set','url_passthrough',true);
`

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headersList     = await headers()
  const country         = headersList.get('x-vercel-ip-country') ?? 'US'  // eslint-disable-line @typescript-eslint/no-unused-vars
  const siteStats       = await getSiteStats()
  const locale          = await getLocale()
  const messages        = await getMessages()
  const dir             = (rtlLocales as string[]).includes(locale) ? 'rtl' : 'ltr'

  // Map locale codes to BCP 47 for OpenGraph (e.g. fr → fr_FR)
  const OG_LOCALES: Record<string, string> = {
    en: 'en_US', fr: 'fr_FR', es: 'es_ES', de: 'de_DE', it: 'it_IT',
    pt: 'pt_BR', ar: 'ar_SA', zh: 'zh_CN', ja: 'ja_JP', ko: 'ko_KR',
    ru: 'ru_RU', nl: 'nl_NL', pl: 'pl_PL', tr: 'tr_TR', vi: 'vi_VN',
    id: 'id_ID', hi: 'hi_IN', sv: 'sv_SE', da: 'da_DK', nb: 'nb_NO',
  }
  const ogLocale = OG_LOCALES[locale] ?? 'en_US'

  const fontClasses = [figtree.variable, ibmPlexMono.variable, inter.variable].join(' ')

  return (
    <html lang={locale} dir={dir} className={fontClasses}>
      <head>
        {/* Consent Mode v2 — MUST be first, before any tracking script */}
        <script dangerouslySetInnerHTML={{ __html: consentInitScript }} />

        {/* Preconnects for Google services */}
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="preconnect" href="https://www.google-analytics.com" />
        <link rel="preconnect" href="https://googleads.g.doubleclick.net" />

        {/* Fonts served locally via next/font/google — no external blocking request */}

        {/* GTM noscript fallback — rendered in body via GTMLoader */}
        {GTM_ID && (
          <script
            async
            src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`}
          />
        )}

        {/* Schema.org structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Dynamic OG locale per language */}
        <meta property="og:locale" content={ogLocale} />
        {/* Source maps disabled in production via next.config */}
      </head>
      <body>
        {/* GTM noscript iframe */}
        {GTM_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        )}

        {/* Google Ads — afterInteractive so Next.js handles injection correctly */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GADS_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-tags-config" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA4_ID}');gtag('config','${GADS_ID}');`}
        </Script>

        <script dangerouslySetInnerHTML={{ __html: `
(function(){
  var w = '%cMarcus Vance — Stop!';
  var s = 'color:red;font-size:32px;font-weight:bold;';
  var m = '%cThis browser console is for developers. Pasting anything here could allow attackers to steal your account. All suspicious activity is logged.';
  var ms = 'font-size:14px;color:#333;';
  try{ console.log(w,s); console.log(m,ms); }catch(e){}
})();
` }} />
        {/* PWA Service Worker */}
        <Script id="pwa-sw" strategy="afterInteractive">{`
          if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
              navigator.serviceWorker.register('/sw.js').catch(() => {})
            })
          }
        `}</Script>
        <NavigationProgress />
        <a href="#main-content" className="skip-link">Skip to content</a>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <SmoothScroll>
            <Cursor />
            <Nav />
            <main id="main-content">{children}</main>
            <Footer />
            <StickyBar courseCount={siteStats.courseCount} monthlyPrice={siteStats.monthlyPrice} />
            <CookieBanner />
            {/* GTM + attribution init (client-side, after consent) */}
            <GTMLoader gtmId={GTM_ID} />
            {/* Visitor ID init + consent-gated pixel loader */}
            <TrackingProvider />
            {/* Affiliate referral tracking (?ref=CODE → POST /api/affiliate/ref) */}
            <Suspense><RefTracker /></Suspense>
          </SmoothScroll>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}

import createMiddleware from 'next-intl/middleware'
import { NextRequest, NextResponse } from 'next/server'
import { locales, defaultLocale } from './i18n/config'

// Country code → locale (Vercel x-vercel-ip-country header)
const COUNTRY_LOCALE: Record<string, string> = {
  // Chinese-speaking regions
  CN: 'zh', TW: 'zh', HK: 'zh', MO: 'zh',
  // Arabic-speaking
  SA: 'ar', AE: 'ar', EG: 'ar', MA: 'ar', DZ: 'ar', TN: 'ar',
  QA: 'ar', KW: 'ar', BH: 'ar', OM: 'ar', JO: 'ar', LB: 'ar', LY: 'ar',
  // Hindi
  IN: 'hi',
  // Japanese
  JP: 'ja',
  // Korean
  KR: 'ko',
  // Russian
  RU: 'ru', BY: 'ru', KZ: 'ru',
  // French
  FR: 'fr', BE: 'fr', LU: 'fr', MC: 'fr', SN: 'fr', CI: 'fr',
  CM: 'fr', MG: 'fr', CD: 'fr', BF: 'fr', ML: 'fr', NE: 'fr',
  // Spanish
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', PE: 'es', CL: 'es',
  VE: 'es', EC: 'es', GT: 'es', CU: 'es', BO: 'es', DO: 'es',
  HN: 'es', PY: 'es', SV: 'es', NI: 'es', CR: 'es', PA: 'es', UY: 'es',
  // Portuguese
  BR: 'pt', PT: 'pt', AO: 'pt', MZ: 'pt',
  // German
  DE: 'de', AT: 'de',
  // Italian
  IT: 'it', SM: 'it',
  // Dutch
  NL: 'nl',
  // Polish
  PL: 'pl',
  // Turkish
  TR: 'tr',
  // Vietnamese
  VN: 'vi',
  // Indonesian
  ID: 'id',
  // Swedish
  SE: 'sv',
  // Danish
  DK: 'da',
  // Norwegian
  NO: 'nb',
}

// Paths that should be excluded from locale detection
const PUBLIC_PATHS = /^\/(api|_next|admin|r|favicon\.ico|manifest\.json|sw\.js|robots\.txt|sitemap\.xml|opengraph-image|icon)/

// Paths that admin + api skip entirely
const SKIP_PATHS = /^\/(api|_next|admin|r\/)/

// next-intl middleware — cookie-based locale, no URL prefix
const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'never',
})

// Locale codes used as ad landing page paths e.g. /zh/, /ar/, /hi/
const LOCALE_SET = new Set(locales as readonly string[])

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip API, static, admin routes
  if (SKIP_PATHS.test(pathname)) return NextResponse.next()

  // --- Locale landing pages for geo-targeted ads ---
  // e.g. /zh → sets cookie, redirects to /
  //      /zh/about → sets cookie, redirects to /about
  const localeMatch = pathname.match(/^\/([a-z]{2})(\/.*)?$/)
  if (localeMatch && LOCALE_SET.has(localeMatch[1])) {
    const locale = localeMatch[1]
    const rest = localeMatch[2] ?? '/'
    const response = NextResponse.redirect(new URL(rest, request.url))
    response.cookies.set('NEXT_LOCALE', locale, {
      maxAge: 60 * 60 * 24 * 365,
      path: '/',
      sameSite: 'lax',
    })
    return response
  }

  // --- Country-based auto-detection (only if no explicit cookie) ---
  if (!request.cookies.get('NEXT_LOCALE')) {
    const country = request.headers.get('x-vercel-ip-country') ?? ''
    const detected = COUNTRY_LOCALE[country]
    if (detected && detected !== defaultLocale) {
      // Run next-intl middleware on a cloned request with cookie pre-set
      const cloned = request.clone() as NextRequest
      const response = intlMiddleware(request)
      response.cookies.set('NEXT_LOCALE', detected, {
        maxAge: 60 * 60 * 24 * 365,
        path: '/',
        sameSite: 'lax',
      })
      return response
    }
  }

  return intlMiddleware(request)
}

export const config = {
  // Run on all routes except pure static files
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|woff2?|ttf|otf|eot)).*)'],
}

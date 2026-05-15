import createMiddleware from 'next-intl/middleware'
import { type NextRequest, NextResponse } from 'next/server'
import { locales, defaultLocale } from './i18n/config'
import { getDefaultCurrency } from './lib/currency'

const COUNTRY_TO_LOCALE: Record<string, string> = {
  FR: 'fr', BE: 'fr', CH: 'fr', LU: 'fr', MC: 'fr', SN: 'fr', CI: 'fr', CM: 'fr',
  DE: 'de', AT: 'de',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es', BO: 'es', PY: 'es', UY: 'es', GT: 'es', HN: 'es', SV: 'es', NI: 'es', CR: 'es', PA: 'es', DO: 'es', CU: 'es',
  IT: 'it',
  BR: 'pt', PT: 'pt', AO: 'pt', MZ: 'pt',
  JP: 'ja',
  KR: 'ko',
  CN: 'zh', TW: 'zh', HK: 'zh', SG: 'zh', MO: 'zh',
  RU: 'ru', BY: 'ru', KZ: 'ru', KG: 'ru',
  NL: 'nl',
  PL: 'pl',
  TR: 'tr',
  VN: 'vi',
  ID: 'id',
  IN: 'hi',
  SE: 'sv',
  DK: 'da',
  NO: 'nb',
  SA: 'ar', AE: 'ar', EG: 'ar', MA: 'ar', DZ: 'ar', TN: 'ar', LY: 'ar', SD: 'ar', IQ: 'ar', SY: 'ar', JO: 'ar', KW: 'ar', QA: 'ar', BH: 'ar', OM: 'ar', YE: 'ar', LB: 'ar',
}

// localePrefix: 'never' — locale is determined by cookie/header only, never in the URL.
// This avoids 404s from missing [locale] folder segments in the app directory.
const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'never',
})

export function middleware(request: NextRequest) {
  if (request.cookies.get('__ban')?.value === '1') {
    return new NextResponse('Forbidden', { status: 403 })
  }

  const { pathname } = request.nextUrl
  const country = request.headers.get('x-vercel-ip-country') ?? ''

  // On first visit (no cookie), set locale cookie from geo — no redirect.
  if (!request.cookies.get('NEXT_LOCALE')?.value) {
    const geoLocale = COUNTRY_TO_LOCALE[country]
    const res = intlMiddleware(request)
    if (geoLocale) {
      res.cookies.set('NEXT_LOCALE', geoLocale, { path: '/', maxAge: 2592000, sameSite: 'lax' })
    }
    if (country && !request.cookies.get('currency')?.value) {
      res.cookies.set('currency', getDefaultCurrency(country), { path: '/', maxAge: 2592000, sameSite: 'lax' })
    }
    return res
  }

  const res = intlMiddleware(request)

  if (!request.cookies.get('currency')?.value && country) {
    res.cookies.set('currency', getDefaultCurrency(country), { path: '/', maxAge: 2592000, sameSite: 'lax' })
  }

  return res
}

export const config = {
  matcher: ['/((?!_next|api|admin|dashboard|r/|.*\\..*).*)'],
}

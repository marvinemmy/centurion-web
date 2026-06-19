import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { locales, defaultLocale } from './i18n/config'

const PROTECTED = ['/admin']

const BOT_PATTERNS = /bot|crawler|spider|scrapy|curl|wget|python-requests|python\/|axios|go-http|java\/|ruby|perl|php|httpclient|okhttp|libwww|lwp-|zgrab|masscan|nmap|nuclei|sqlmap|nikto|dirbuster|gobuster|wfuzz/i

const ipCounters = new Map<string, { count: number; reset: number }>()
const RATE_LIMITS: Record<string, number> = {
  '/api/auth': 5,
  '/api/':    30,
  '/login':   10,
}

const COUNTRY_TO_LOCALE: Record<string, string> = {
  FR: 'fr', BE: 'fr', CH: 'fr', LU: 'fr', MC: 'fr', SN: 'fr', CI: 'fr', CM: 'fr',
  DE: 'de', AT: 'de',
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es', BO: 'es', PY: 'es', UY: 'es', GT: 'es', HN: 'es', SV: 'es', NI: 'es', CR: 'es', PA: 'es', DO: 'es', CU: 'es',
  IT: 'it',
  BR: 'pt', PT: 'pt', AO: 'pt', MZ: 'pt',
  JP: 'ja', KR: 'ko',
  CN: 'zh', TW: 'zh', HK: 'zh', SG: 'zh', MO: 'zh',
  RU: 'ru', BY: 'ru', KZ: 'ru', KG: 'ru',
  NL: 'nl', PL: 'pl', TR: 'tr', VN: 'vi', ID: 'id', IN: 'hi',
  SE: 'sv', DK: 'da', NO: 'nb',
  SA: 'ar', AE: 'ar', EG: 'ar', MA: 'ar', DZ: 'ar', TN: 'ar', LY: 'ar', SD: 'ar',
  IQ: 'ar', SY: 'ar', JO: 'ar', KW: 'ar', QA: 'ar', BH: 'ar', OM: 'ar', YE: 'ar', LB: 'ar',
}

function rateLimit(ip: string, limit: number): boolean {
  const now   = Date.now()
  const entry = ipCounters.get(ip)
  if (!entry || entry.reset < now) { ipCounters.set(ip, { count: 1, reset: now + 60_000 }); return true }
  if (++entry.count > limit) return false
  return true
}

function isSuspicious(req: NextRequest): boolean {
  const ua  = req.headers.get('user-agent') ?? ''
  const al  = req.headers.get('accept-language')
  const acc = req.headers.get('accept') ?? ''
  return !ua || BOT_PATTERNS.test(ua) || !al || acc === '*/*' || /HeadlessChrome/i.test(ua)
}

function isProtected(pathname: string) {
  return PROTECTED.some(p => pathname === p || pathname.startsWith(p + '/'))
}

const VC_COOKIE   = '_vc'
const CONV_COOKIE = '_conv'
const VC_MAX_AGE  = 34_128_000

function vcCookieHeader(value: number): string {
  return [`${VC_COOKIE}=${value}`, `Max-Age=${VC_MAX_AGE}`, 'Path=/', 'SameSite=Lax', 'Secure'].join('; ')
}

const LOCALE_SET = new Set(locales as readonly string[])

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const ip      = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '0.0.0.0'
  const country = request.headers.get('x-vercel-ip-country') ?? ''

  // 0a. Locale landing pages (e.g. /fr → sets NEXT_LOCALE cookie + redirects to /)
  const localeMatch = pathname.match(/^\/([a-z]{2})(\/.*)?$/)
  if (localeMatch && LOCALE_SET.has(localeMatch[1])) {
    const loc  = localeMatch[1]
    const rest = localeMatch[2] ?? '/'
    const response = NextResponse.redirect(new URL(rest, request.url))
    response.cookies.set('NEXT_LOCALE', loc, { maxAge: 31536000, path: '/', sameSite: 'lax' })
    return response
  }

  // 0. Landing A/B rotation — home route only
  let pendingVcCookie: string | null = null
  if (pathname === '/') {
    const vcRaw  = request.cookies.get(VC_COOKIE)?.value
    const conv   = request.cookies.get(CONV_COOKIE)?.value
    const cur    = vcRaw ? parseInt(vcRaw, 10) : 0
    const next   = isNaN(cur) ? 1 : cur + 1
    pendingVcCookie = vcCookieHeader(next)

    let rewriteTo: string | null = null
    if (conv !== '1') {
      const utm = request.nextUrl.searchParams.get('utm_source')?.toLowerCase() ?? ''
      if (utm === 'google')         rewriteTo = '/l/b'
      else if (utm === 'linkedin')  rewriteTo = '/l/c'
      else {
        // Cycle: 1→A(/), 2→B, 3→C, 4→D, 5→E, 6→F, 7→A ...
        const cycle = ((next - 1) % 6) + 1
        if      (cycle === 2) rewriteTo = '/l/b'
        else if (cycle === 3) rewriteTo = '/l/c'
        else if (cycle === 4) rewriteTo = '/l/d'
        else if (cycle === 5) rewriteTo = '/l/e'
        else if (cycle === 6) rewriteTo = '/l/f'
      }
    }

    if (rewriteTo) {
      const url = request.nextUrl.clone()
      url.pathname = rewriteTo
      const res = NextResponse.rewrite(url)
      res.headers.append('Set-Cookie', pendingVcCookie)
      return res
    }
  }

  // 1. Honeypot trap
  if (pathname.startsWith('/trap')) {
    return new NextResponse('Not Found', { status: 404 })
  }

  // 2. Banned visitor
  if (request.cookies.get('__ban')?.value === '1') {
    return new NextResponse('Forbidden', { status: 403 })
  }

  // 3. Bot detection + rate limiting on API routes
  if (pathname.startsWith('/api/')) {
    if (isSuspicious(request)) return new NextResponse('Forbidden', { status: 403 })
    const matchedRoute = Object.keys(RATE_LIMITS).find(r => pathname.startsWith(r))
    const limit = matchedRoute ? (RATE_LIMITS[matchedRoute] ?? 60) : 60
    if (!rateLimit(ip, limit)) {
      return new NextResponse('Too Many Requests', { status: 429, headers: { 'Retry-After': '60' } })
    }
  }

  // 4. Supabase auth — protect /dashboard and /admin
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    let supaResponse = NextResponse.next({ request })
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll: (cookiesToSet) => {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
            supaResponse = NextResponse.next({ request })
            cookiesToSet.forEach(({ name, value, options }) => supaResponse.cookies.set(name, value, options))
          },
        },
      }
    )
    const { data: { user } } = await supabase.auth.getUser()

    if (isProtected(pathname) && !user) {
      return NextResponse.redirect(new URL('/download', request.url))
    }
  }

  // 5. i18n — force English, pass via header (flat routes, no URL rewriting)
  const localeCookie = request.cookies.get('NEXT_LOCALE')?.value
  const locale = (locales as readonly string[]).includes(localeCookie ?? '') ? localeCookie! : defaultLocale

  const reqHeaders = new Headers(request.headers)
  reqHeaders.set('x-next-intl-locale', locale)

  const res = NextResponse.next({ request: { headers: reqHeaders } })

  // Auto-detect locale from country if no cookie, fallback to English
  if (!localeCookie) {
    const detected = COUNTRY_TO_LOCALE[country] ?? 'en'
    res.cookies.set('NEXT_LOCALE', detected, { path: '/', maxAge: 2592000, sameSite: 'lax' })
  }

  // Append visit-count cookie for home pass-through
  if (pendingVcCookie) res.headers.append('Set-Cookie', pendingVcCookie)

  return res
}

export const config = {
  matcher: ['/((?!_next|_vercel|api|admin|dashboard|r/|.*\\..*).*)'],
}

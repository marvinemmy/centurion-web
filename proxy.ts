import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

const PROTECTED = ['/dashboard', '/admin']

const BOT_PATTERNS = /bot|crawler|spider|scrapy|curl|wget|python-requests|python\/|axios|go-http|java\/|ruby|perl|php|httpclient|okhttp|libwww|lwp-|zgrab|masscan|nmap|nuclei|sqlmap|nikto|dirbuster|gobuster|wfuzz/i

// In-process rate limiter (single instance — upgrade to Upstash for cross-instance)
const ipCounters = new Map<string, { count: number; reset: number }>()
const RATE_LIMITS: Record<string, number> = {
  '/api/auth': 5,
  '/api/':    30,
  '/login':   10,
}

function rateLimit(ip: string, limit: number): boolean {
  const now   = Date.now()
  const entry = ipCounters.get(ip)
  if (!entry || entry.reset < now) { ipCounters.set(ip, { count: 1, reset: now + 60_000 }); return true }
  if (++entry.count > limit)       return false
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

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '0.0.0.0'

  // 1. Honeypot trap
  if (pathname.startsWith('/trap')) {
    console.warn(`[TRAP] ip=${ip} ua=${request.headers.get('user-agent')}`)
    return new NextResponse('Not Found', { status: 404 })
  }

  // 2. Bot detection + rate limiting on API routes
  if (pathname.startsWith('/api/')) {
    if (isSuspicious(request)) {
      return new NextResponse('Forbidden', { status: 403 })
    }
    const matchedRoute = Object.keys(RATE_LIMITS).find(r => pathname.startsWith(r))
    const limit = matchedRoute ? (RATE_LIMITS[matchedRoute] ?? 60) : 60
    if (!rateLimit(ip, limit)) {
      return new NextResponse('Too Many Requests', { status: 429, headers: { 'Retry-After': '60' } })
    }
  }

  // 3. Supabase auth for protected routes
  let response = NextResponse.next({ request })

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return response
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  if (isProtected(pathname) && !user) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (user && (pathname === '/login' || pathname === '/register')) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!_next|_vercel|.*\\..*).*)'],
}

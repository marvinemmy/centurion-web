import { NextRequest, NextResponse } from 'next/server'

// ── Constants ─────────────────────────────────────────────────────────────────

const VC_COOKIE  = '_vc'   // visit count — client-readable
const CONV_COOKIE = '_conv' // conversion flag — skip rotation when set
const MAX_AGE    = 34_128_000 // 13 months in seconds

// ── Helpers ───────────────────────────────────────────────────────────────────

function buildVcCookie(value: number): string {
  return [
    `${VC_COOKIE}=${value}`,
    `Max-Age=${MAX_AGE}`,
    'Path=/',
    'SameSite=Lax',
    'Secure',
  ].join('; ')
}

// ── Middleware ────────────────────────────────────────────────────────────────

export function middleware(req: NextRequest): NextResponse {
  // ── 1. Read current cookies ───────────────────────────────────────────────
  const vcRaw   = req.cookies.get(VC_COOKIE)?.value
  const conv    = req.cookies.get(CONV_COOKIE)?.value
  const current = vcRaw ? parseInt(vcRaw, 10) : 0
  const next    = isNaN(current) ? 1 : current + 1

  // ── 2. Build the Set-Cookie header value ──────────────────────────────────
  const setCookieValue = buildVcCookie(next)

  // ── 3. Converted visitors — skip rotation entirely ───────────────────────
  if (conv === '1') {
    const passThrough = NextResponse.next()
    passThrough.headers.append('Set-Cookie', setCookieValue)
    return passThrough
  }

  // ── 4. Source-based routing (overrides visit-count rotation) ─────────────
  const utmSource = req.nextUrl.searchParams.get('utm_source')?.toLowerCase() ?? ''

  if (utmSource === 'facebook' || utmSource === 'instagram') {
    // Landing A — serve as-is (no rewrite needed)
    const passThrough = NextResponse.next()
    passThrough.headers.append('Set-Cookie', setCookieValue)
    return passThrough
  }

  if (utmSource === 'google') {
    const url = req.nextUrl.clone()
    url.pathname = '/l/b'
    const rewrite = NextResponse.rewrite(url)
    rewrite.headers.append('Set-Cookie', setCookieValue)
    return rewrite
  }

  if (utmSource === 'linkedin') {
    const url = req.nextUrl.clone()
    url.pathname = '/l/c'
    const rewrite = NextResponse.rewrite(url)
    rewrite.headers.append('Set-Cookie', setCookieValue)
    return rewrite
  }

  // ── 5. Visit-count rotation ───────────────────────────────────────────────
  // next reflects the visit that is happening right now (1-indexed)
  let rewritePath: string | null = null

  if (next === 1) {
    rewritePath = null       // visit 1 → Landing A, serve as-is
  } else if (next === 2) {
    rewritePath = '/l/b'     // visit 2 → Landing B
  } else if (next === 3) {
    rewritePath = '/l/c'     // visit 3 → Landing C
  } else {
    rewritePath = '/l/d'     // visit 4+ → Landing D
  }

  if (rewritePath) {
    const url = req.nextUrl.clone()
    url.pathname = rewritePath
    const rewrite = NextResponse.rewrite(url)
    rewrite.headers.append('Set-Cookie', setCookieValue)
    return rewrite
  }

  // Landing A pass-through (visit 1 or no match)
  const passThrough = NextResponse.next()
  passThrough.headers.append('Set-Cookie', setCookieValue)
  return passThrough
}

// ── Matcher ───────────────────────────────────────────────────────────────────

export const config = {
  matcher: ['/'],
}

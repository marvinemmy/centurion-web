import { NextRequest, NextResponse } from 'next/server'
import { LP_VARIANTS, type LpVariant } from './lib/ab'

const AB_COOKIE = 'ab_lp'
// Set AB_TESTING_ENABLED=true in Vercel env vars to activate split traffic on /
const AB_ENABLED = process.env.AB_TESTING_ENABLED === 'true'
// Weight for original landing page (rest split equally among variants)
const ORIGINAL_WEIGHT = 0.3

function assignVariant(): string {
  const r = Math.random()
  if (r < ORIGINAL_WEIGHT) return 'original'
  const variantIndex = Math.floor((r - ORIGINAL_WEIGHT) / ((1 - ORIGINAL_WEIGHT) / LP_VARIANTS.length))
  return LP_VARIANTS[Math.min(variantIndex, LP_VARIANTS.length - 1)]
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Only intercept root path for A/B testing
  if (pathname === '/' && AB_ENABLED) {
    const existing = req.cookies.get(AB_COOKIE)?.value
    const isValidVariant = (v: string): v is LpVariant | 'original' =>
      v === 'original' || LP_VARIANTS.includes(v as LpVariant)

    const variant = (existing && isValidVariant(existing)) ? existing : assignVariant()
    const isNew = !existing || !isValidVariant(existing)

    let res: NextResponse
    if (variant === 'original') {
      res = NextResponse.next()
    } else {
      res = NextResponse.rewrite(new URL(`/lp/${variant}`, req.url))
    }

    if (isNew) {
      res.cookies.set(AB_COOKIE, variant, {
        maxAge: 60 * 60 * 24 * 30,
        path: '/',
        sameSite: 'lax',
        httpOnly: false,
      })
    }

    // Expose variant to analytics via header
    res.headers.set('X-AB-Variant', variant)
    return res
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|icon|apple-icon|manifest|images|icons).*)',
  ],
}

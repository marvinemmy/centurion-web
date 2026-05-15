import { NextRequest, NextResponse } from 'next/server'
import { createClient }              from '@/lib/supabase/server'

const APP_URL   = process.env.NEXT_PUBLIC_APP_URL ?? 'https://marcusvance.com'
const MAX_AGE   = 60 * 60 * 24 * 90   // 90 days (functional cookie, not advertising)

async function sha256(value: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

export async function GET(
  req:     NextRequest,
  { params }: { params: Promise<{ slug: string }> }
): Promise<NextResponse> {
  const { slug } = await params
  const supabase  = await createClient()

  // Resolve slug → referral_code
  const { data: code } = await supabase
    .from('referral_codes')
    .select('id, is_active')
    .eq('slug', slug)
    .maybeSingle()

  // Always redirect (don't 404 — prevents enumeration)
  const destination = req.nextUrl.searchParams.get('to')
    ? `${APP_URL}/${req.nextUrl.searchParams.get('to')}`
    : APP_URL

  const res = NextResponse.redirect(destination, { status: 302 })

  if (!code?.is_active) return res

  // Log the click (fire-and-forget)
  const ip      = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? ''
  const country = req.headers.get('x-vercel-ip-country') ?? ''
  const ua      = req.headers.get('user-agent')?.slice(0, 512) ?? ''
  const source  = req.nextUrl.searchParams.get('src') ?? 'organic'
  const vidCookie = req.cookies.get('_vid')?.value ?? ''

  const ipHashed = ip ? await sha256(ip) : null

  void supabase.from('referral_clicks').insert({
    referral_code_id: code.id,
    visitor_id:       vidCookie || null,
    ip_hashed:        ipHashed,
    user_agent:       ua,
    country,
    source,
  })

  // Set attribution cookie _ref (first-touch, 90 days)
  // HttpOnly=false so client JS can read it for Enhanced Conversions
  const cookieParts = [
    `_ref=${code.id}`,
    `Max-Age=${MAX_AGE}`,
    'Path=/',
    'SameSite=Lax',
    'Secure',
  ]
  res.headers.set('Set-Cookie', cookieParts.join('; '))

  return res
}

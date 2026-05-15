import { NextRequest, NextResponse } from 'next/server'
import { createClient }              from '@/lib/supabase/server'
import { uuidv4 }                    from '@/lib/tracking/visitor'

// Server-side visitor ID endpoint
// - Sets first-party HTTP cookie _vid (Max-Age 13 months, SameSite=Lax)
// - Upserts visitors row in Postgres
// - Optionally links visitorId → userId (post-login reconciliation)

const COOKIE_NAME   = '_vid'
const MAX_AGE       = 34_128_000          // 13 months in seconds (CNIL limit)
const COOKIE_DOMAIN = process.env.COOKIE_DOMAIN ?? ''

interface Body {
  visitorId?: string
  userId?:    string
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  try {
  let body: Body = {}
  try { body = (await req.json()) as Body } catch { /* empty body OK */ }

  const incomingId  = body.visitorId?.trim()
  const cookieVid   = req.cookies.get(COOKIE_NAME)?.value
  const visitorId   = incomingId ?? cookieVid ?? uuidv4()

  // ── Enrich with request metadata ─────────────────────────────────────────
  const ip          = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? ''
  const country     = req.headers.get('x-vercel-ip-country') ?? ''
  const ua          = req.headers.get('user-agent') ?? ''
  const lang        = req.headers.get('accept-language')?.split(',')[0] ?? ''

  // SHA-256 hash of IP (never store raw IP)
  const ipHashed = ip
    ? Buffer.from(
        await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip))
      ).toString('hex')
    : null

  // ── Upsert visitors row ───────────────────────────────────────────────────
  try {
    const supabase = await createClient()
    const now      = new Date().toISOString()

    const { data: existing } = await supabase
      .from('visitors')
      .select('visitor_id, total_visits, total_pageviews')
      .eq('visitor_id', visitorId)
      .maybeSingle()

    if (existing) {
      await supabase
        .from('visitors')
        .update({
          last_seen_at: now,
          total_visits: existing.total_visits + 1,
          updated_at:   now,
          ...(body.userId ? { user_id: body.userId } : {}),
        })
        .eq('visitor_id', visitorId)
    } else {
      await supabase
        .from('visitors')
        .insert({
          visitor_id:    visitorId,
          first_seen_at: now,
          last_seen_at:  now,
          total_visits:  1,
          total_pageviews: 0,
          ip_hashed:     ipHashed,
          user_agent:    ua.slice(0, 512),
          country,
          language:      lang,
          user_id:       body.userId ?? null,
          updated_at:    now,
        })
    }
  } catch { /* DB errors are non-fatal for the visitor */ }

  // ── Build response with Set-Cookie ────────────────────────────────────────
  const cookieParts = [
    `${COOKIE_NAME}=${visitorId}`,
    `Max-Age=${MAX_AGE}`,
    'Path=/',
    'SameSite=Lax',
    'Secure',
    ...(COOKIE_DOMAIN ? [`Domain=${COOKIE_DOMAIN}`] : []),
  ]

  const res = NextResponse.json({ visitorId })
  res.headers.set('Set-Cookie', cookieParts.join('; '))
  res.headers.set('Cache-Control', 'no-store')
  return res
  } catch {
    return NextResponse.json({ visitorId: null }, { status: 500 })
  }
}

// GET: just refresh the cookie without a body (beacon-compatible)
export async function GET(req: NextRequest): Promise<NextResponse> {
  return POST(req)
}

import { NextRequest, NextResponse } from 'next/server'
import { createClient }              from '@/lib/supabase/server'

// ── Types ─────────────────────────────────────────────────────────────────────

type EventType =
  | 'pageview'
  | 'download_click'
  | 'download_complete'
  | 'cta_click'
  | 'session_end'

type LandingVersion = 'a' | 'b' | 'c' | 'd'

interface TrackBody {
  visitorId:      string
  eventType:      EventType
  page?:          string
  landingVersion?: LandingVersion
  metadata?:      Record<string, string | number | boolean>
}

// ── POST /api/track ───────────────────────────────────────────────────────────

export async function POST(req: NextRequest): Promise<NextResponse> {
  // ── Parse body ────────────────────────────────────────────────────────────
  let body: Partial<TrackBody> = {}
  try {
    body = (await req.json()) as Partial<TrackBody>
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Invalid JSON body' },
      { status: 400 }
    )
  }

  // ── Validate required fields ──────────────────────────────────────────────
  const { visitorId, eventType, page, landingVersion, metadata } = body

  if (!visitorId || typeof visitorId !== 'string' || !visitorId.trim()) {
    return NextResponse.json(
      { ok: false, error: 'Missing required field: visitorId' },
      { status: 400 }
    )
  }

  const validEventTypes: EventType[] = [
    'pageview',
    'download_click',
    'download_complete',
    'cta_click',
    'session_end',
  ]
  if (!eventType || !validEventTypes.includes(eventType)) {
    return NextResponse.json(
      { ok: false, error: `Missing or invalid field: eventType. Must be one of: ${validEventTypes.join(', ')}` },
      { status: 400 }
    )
  }

  const now = new Date().toISOString()

  try {
    const supabase = await createClient()

    // ── Insert into events (append-only log) ─────────────────────────────────
    try {
      await supabase.from('events').insert({
        visitor_id:      visitorId.trim(),
        event_type:      eventType,
        page:            page ?? null,
        landing_version: landingVersion ?? null,
        metadata:        metadata ?? null,
        created_at:      now,
      })
    } catch { /* DB errors are non-fatal */ }

    // ── Upsert conversions (only for download events) ─────────────────────────
    if (eventType === 'download_click' || eventType === 'download_complete') {
      try {
        const platform =
          metadata?.platform !== undefined
            ? String(metadata.platform)
            : null

        await supabase.from('conversions').insert({
          visitor_id:      visitorId.trim(),
          landing_version: landingVersion ?? null,
          platform,
          created_at:      now,
        })
      } catch { /* DB errors are non-fatal */ }
    }

    // ── Increment total_pageviews for pageview events ─────────────────────────
    if (eventType === 'pageview') {
      try {
        await supabase.rpc('increment_pageviews', { vid: visitorId.trim() })
          .then(async ({ error }) => {
            // Fall back to manual update if the RPC doesn't exist
            if (error) {
              const { data: visitor } = await supabase
                .from('visitors')
                .select('total_pageviews')
                .eq('visitor_id', visitorId.trim())
                .maybeSingle()

              if (visitor) {
                await supabase
                  .from('visitors')
                  .update({ total_pageviews: visitor.total_pageviews + 1 })
                  .eq('visitor_id', visitorId.trim())
              }
            }
          })
      } catch { /* DB errors are non-fatal */ }
    }
  } catch { /* createClient failure is non-fatal */ }

  return NextResponse.json({ ok: true })
}

import { NextRequest, NextResponse } from 'next/server'
import { createClient }              from '@/lib/supabase/server'
import {
  syncGoogleCustomerMatch,
  syncMetaCustomAudience,
  computeEngagementScore,
  getIntentLevel,
  type VisitorRow,
} from '@/lib/tracking/customerMatch'

// Cron endpoint — called hourly by Vercel Cron
// Vercel cron config in vercel.json:
// { "crons": [{ "path": "/api/audiences/sync", "schedule": "0 * * * *" }] }

const CRON_SECRET = process.env.CRON_SECRET ?? ''

// Google user list IDs — create these in Google Ads Manager and add to env
const G_LIST_ALL    = process.env.GOOGLE_LIST_ALL_EMAIL     ?? ''
const G_LIST_7D     = process.env.GOOGLE_LIST_VISITED_7D    ?? ''
const G_LIST_30D    = process.env.GOOGLE_LIST_VISITED_30D   ?? ''
const G_LIST_90D    = process.env.GOOGLE_LIST_VISITED_90D   ?? ''
const G_LIST_BUYERS = process.env.GOOGLE_LIST_PURCHASERS    ?? ''

// Meta audience IDs — create in Ads Manager → Audiences → Customer List
const M_AUD_ALL     = process.env.META_AUDIENCE_ALL_EMAIL   ?? ''
const M_AUD_7D      = process.env.META_AUDIENCE_VISITED_7D  ?? ''
const M_AUD_30D     = process.env.META_AUDIENCE_VISITED_30D ?? ''
const M_AUD_BUYERS  = process.env.META_AUDIENCE_PURCHASERS  ?? ''

export async function POST(req: NextRequest): Promise<NextResponse> {
  // Authenticate cron call
  const auth = req.headers.get('authorization')
  if (!CRON_SECRET || auth !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json({ ok: false }, { status: 401 })
  }

  const supabase = await createClient()
  const now      = new Date()

  const d7   = new Date(now); d7.setDate(d7.getDate() - 7)
  const d30  = new Date(now); d30.setDate(d30.getDate() - 30)
  const d90  = new Date(now); d90.setDate(d90.getDate() - 90)
  const d180 = new Date(now); d180.setDate(d180.getDate() - 180)

  // ── Fetch visitors with email ─────────────────────────────────────────────
  const { data: allVisitors } = await supabase
    .from('visitors')
    .select('visitor_id, email_hashed, phone_hashed, last_seen_at, total_pageviews, updated_at')
    .not('email_hashed', 'is', null)

  const rows = (allVisitors ?? []) as Array<{
    visitor_id:    string
    email_hashed:  string | null
    phone_hashed:  string | null
    last_seen_at:  string
    total_pageviews: number
  }>

  // ── Fetch audience signals for purchased flag ─────────────────────────────
  const { data: signals } = await supabase
    .from('audience_signals')
    .select('visitor_id, purchased, viewed_pricing, initiated_checkout, total_time_seconds, engagement_score')

  const signalMap = new Map(
    (signals ?? []).map(s => [s.visitor_id as string, s])
  )

  const toRow = (v: typeof rows[0]): VisitorRow => ({
    visitor_id:      v.visitor_id,
    email_hashed:    v.email_hashed,
    phone_hashed:    v.phone_hashed,
    last_seen_at:    v.last_seen_at,
    total_pageviews: v.total_pageviews,
    purchased:       (signalMap.get(v.visitor_id)?.purchased as boolean | undefined) ?? false,
  })

  // ── Segment visitors ──────────────────────────────────────────────────────
  const all       = rows.map(toRow)
  const v7d       = all.filter(v => new Date(v.last_seen_at) >= d7)
  const v30d      = all.filter(v => new Date(v.last_seen_at) >= d30)
  const v90d      = all.filter(v => new Date(v.last_seen_at) >= d90)
  const buyers30d = all.filter(v => v.purchased && new Date(v.last_seen_at) >= d30)
  const buyers180 = all.filter(v => v.purchased && new Date(v.last_seen_at) >= d180)

  // ── Update audience_signals scores ───────────────────────────────────────
  for (const row of rows) {
    const sig = signalMap.get(row.visitor_id)
    const score = computeEngagementScore(
      row.total_pageviews,
      (sig?.total_time_seconds as number | undefined) ?? 0,
      (sig?.viewed_pricing as boolean | undefined) ?? false,
      (sig?.initiated_checkout as boolean | undefined) ?? false,
    )
    const intent = getIntentLevel(
      score,
      (sig?.viewed_pricing as boolean | undefined) ?? false,
      (sig?.initiated_checkout as boolean | undefined) ?? false,
    )

    await supabase
      .from('audience_signals')
      .upsert({
        visitor_id:       row.visitor_id,
        engagement_score: score,
        intent_level:     intent,
        updated_at:       now.toISOString(),
      }, { onConflict: 'visitor_id' })
  }

  // ── Google Customer Match ─────────────────────────────────────────────────
  await Promise.allSettled([
    G_LIST_ALL    && syncGoogleCustomerMatch(G_LIST_ALL,    all),
    G_LIST_7D     && syncGoogleCustomerMatch(G_LIST_7D,     v7d),
    G_LIST_30D    && syncGoogleCustomerMatch(G_LIST_30D,    v30d),
    G_LIST_90D    && syncGoogleCustomerMatch(G_LIST_90D,    v90d),
    G_LIST_BUYERS && syncGoogleCustomerMatch(G_LIST_BUYERS, buyers30d),
  ])

  // ── Meta Custom Audiences ─────────────────────────────────────────────────
  await Promise.allSettled([
    M_AUD_ALL    && syncMetaCustomAudience(M_AUD_ALL,    all),
    M_AUD_7D     && syncMetaCustomAudience(M_AUD_7D,     v7d),
    M_AUD_30D    && syncMetaCustomAudience(M_AUD_30D,    v30d),
    M_AUD_BUYERS && syncMetaCustomAudience(M_AUD_BUYERS, buyers30d),
  ])

  return NextResponse.json({
    ok: true,
    synced: {
      all:        all.length,
      visited_7d: v7d.length,
      visited_30d: v30d.length,
      visited_90d: v90d.length,
      buyers_30d: buyers30d.length,
      buyers_180d: buyers180.length,
    },
  })
}

// Vercel Cron calls GET
export { POST as GET }

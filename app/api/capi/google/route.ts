import { NextRequest, NextResponse } from 'next/server'
import { capiGuard } from '@/lib/capi-guard'

// Google Ads Enhanced Conversions — server-side upload
// Uses the Google Ads API Conversion Upload endpoint

const DEVELOPER_TOKEN = process.env.GOOGLE_ADS_DEVELOPER_TOKEN ?? ''
const CUSTOMER_ID     = process.env.GOOGLE_ADS_CUSTOMER_ID?.replace(/-/g, '') ?? ''
const REFRESH_TOKEN   = process.env.GOOGLE_ADS_REFRESH_TOKEN ?? ''
const CLIENT_ID       = process.env.GOOGLE_CLIENT_ID ?? ''
const CLIENT_SECRET   = process.env.GOOGLE_CLIENT_SECRET ?? ''
const API_BASE        = 'https://googleads.googleapis.com/v16'

async function sha256(value: string): Promise<string> {
  const buf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(value.trim().toLowerCase())
  )
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

async function getAccessToken(): Promise<string> {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method:  'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type:    'refresh_token',
      client_id:     CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token: REFRESH_TOKEN,
    }),
  })
  const data = await res.json() as { access_token?: string }
  return data.access_token ?? ''
}

interface GoogleCapiBody {
  conversionLabel: string
  eventId:         string
  value?:          number
  currency?:       string
  transactionId?:  string
  email?:          string
  phone?:          string
  gclid?:          string
  gbraid?:         string
  wbraid?:         string
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!DEVELOPER_TOKEN || !CUSTOMER_ID || !REFRESH_TOKEN) {
    return NextResponse.json({ ok: false, reason: 'Google Ads API not configured' }, { status: 200 })
  }

  let body: GoogleCapiBody
  try { body = (await req.json()) as GoogleCapiBody }
  catch { return NextResponse.json({ ok: false }, { status: 400 }) }

  const guardError = capiGuard(req)
  if (guardError) return NextResponse.json({ ok: false, reason: guardError }, { status: 403 })

  try {
    const accessToken = await getAccessToken()

    // Build Enhanced Conversions user identifiers
    const userIdentifiers: Array<Record<string, unknown>> = []
    if (body.email) {
      userIdentifiers.push({ hashedEmail: await sha256(body.email) })
    }
    if (body.phone) {
      userIdentifiers.push({ hashedPhoneNumber: await sha256(body.phone.replace(/\D/g, '')) })
    }

    const clickType = body.gclid ? 'GCLID'
                    : body.gbraid ? 'GBRAID'
                    : body.wbraid ? 'WBRAID'
                    : null

    if (!clickType && userIdentifiers.length === 0) {
      return NextResponse.json({ ok: false, reason: 'No gclid or user identifier' }, { status: 200 })
    }

    const conversion: Record<string, unknown> = {
      conversionAction:    `customers/${CUSTOMER_ID}/conversionActions/${body.conversionLabel}`,
      conversionDateTime:  new Date().toISOString().replace('T', ' ').replace(/\.\d+Z$/, '+00:00'),
      orderId:             body.transactionId ?? body.eventId,
      conversionValue:     body.value ?? 0,
      currencyCode:        body.currency ?? 'USD',
      ...(userIdentifiers.length && { userIdentifiers }),
    }

    if (body.gclid)   conversion['gclid']  = body.gclid
    if (body.gbraid)  conversion['gbraid'] = body.gbraid
    if (body.wbraid)  conversion['wbraid'] = body.wbraid

    const res = await fetch(
      `${API_BASE}/customers/${CUSTOMER_ID}:uploadClickConversions`,
      {
        method:  'POST',
        headers: {
          'Authorization':     `Bearer ${accessToken}`,
          'developer-token':   DEVELOPER_TOKEN,
          'Content-Type':      'application/json',
        },
        body: JSON.stringify({
          conversions:                  [conversion],
          partialFailure:               true,
          validateOnly:                 false,
        }),
      }
    )
    const json = await res.json() as Record<string, unknown>
    return NextResponse.json({ ok: true, google: json })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'unknown'
    return NextResponse.json({ ok: false, error: msg }, { status: 500 })
  }
}

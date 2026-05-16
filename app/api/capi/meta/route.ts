import { NextRequest, NextResponse } from 'next/server'
import { capiGuard } from '@/lib/capi-guard'

// Meta Conversions API — server-side event forwarding
// Runs in parallel with client pixel for deduplication via event_id

const PIXEL_ID  = process.env.META_CAPI_PIXEL_ID  ?? ''
const TOKEN     = process.env.META_CAPI_TOKEN      ?? ''
const HASH_SALT = process.env.HASH_SALT            ?? ''
const API_URL   = `https://graph.facebook.com/v19.0/${PIXEL_ID}/events`

async function sha256(value: string): Promise<string> {
  const buf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(value.trim().toLowerCase())
  )
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

interface CapiBody {
  event:          string
  eventId:        string
  eventSourceUrl: string
  fbp?:           string
  fbc?:           string
  userData?: {
    email?:     string
    phone?:     string
    firstName?: string
    lastName?:  string
    city?:      string
    country?:   string
    zipCode?:   string
  }
  customData?: {
    value?:        number
    currency?:     string
    content_ids?:  string[]
    content_type?: string
    order_id?:     string
  }
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!PIXEL_ID || !TOKEN) {
    return NextResponse.json({ ok: false, reason: 'Meta CAPI not configured' }, { status: 200 })
  }

  let body: CapiBody
  try { body = (await req.json()) as CapiBody }
  catch { return NextResponse.json({ ok: false }, { status: 400 }) }

  const guardError = capiGuard(req, body.event)
  if (guardError) return NextResponse.json({ ok: false, reason: guardError }, { status: 403 })

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? ''
  const ua = req.headers.get('user-agent') ?? ''

  // Build user_data with hashed PII
  const ud: Record<string, string | string[]> = {}
  if (body.userData?.email)     ud['em']     = [await sha256(body.userData.email)]
  if (body.userData?.phone)     ud['ph']     = [await sha256(body.userData.phone.replace(/\D/g,''))]
  if (body.userData?.firstName) ud['fn']     = [await sha256(body.userData.firstName)]
  if (body.userData?.lastName)  ud['ln']     = [await sha256(body.userData.lastName)]
  if (body.userData?.city)      ud['ct']     = [await sha256(body.userData.city)]
  if (body.userData?.country)   ud['country']= [await sha256(body.userData.country)]
  if (body.userData?.zipCode)   ud['zp']     = [await sha256(body.userData.zipCode)]
  if (body.fbp)                 ud['fbp']    = body.fbp
  if (body.fbc)                 ud['fbc']    = body.fbc
  if (ip)                       ud['client_ip_address'] = ip
  if (ua)                       ud['client_user_agent']  = ua

  const payload = {
    data: [{
      event_name:        body.event,
      event_time:        Math.floor(Date.now() / 1000),
      event_id:          body.eventId,
      event_source_url:  body.eventSourceUrl,
      action_source:     'website',
      user_data:         ud,
      custom_data:       body.customData ?? {},
    }],
    test_event_code: process.env.META_CAPI_TEST_CODE ?? undefined,
  }

  try {
    const res = await fetch(`${API_URL}?access_token=${TOKEN}`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    })
    const json = await res.json() as Record<string, unknown>
    return NextResponse.json({ ok: true, meta: json })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'unknown'
    return NextResponse.json({ ok: false, error: msg }, { status: 500 })
  }
}

// Suppress the HASH_SALT import warning — used for future server-side anonymization
void HASH_SALT

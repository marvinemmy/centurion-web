import { NextRequest, NextResponse } from 'next/server'
import { capiGuard } from '@/lib/capi-guard'

// TikTok Events API — server-side forwarding

const PIXEL_ID = process.env.TIKTOK_EVENTS_TOKEN   // actually used as pixel_code
const TOKEN    = process.env.TIKTOK_EVENTS_TOKEN ?? ''
const API_URL  = 'https://business-api.tiktok.com/open_api/v1.3/event/track/'

async function sha256(value: string): Promise<string> {
  const buf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(value.trim().toLowerCase())
  )
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

interface TikTokCapiBody {
  event:          string
  eventId:        string
  eventSourceUrl: string
  ttclid?:        string
  email?:         string
  phone?:         string
  properties?: {
    value?:        number
    currency?:     string
    content_id?:   string
    content_name?: string
  }
}

// Map standard names to TikTok event names
const EVENT_MAP: Record<string, string> = {
  PageView:             'ViewContent',
  ViewContent:          'ViewContent',
  InitiateCheckout:     'InitiateCheckout',
  Purchase:             'PlaceAnOrder',
  CompletePayment:      'CompletePayment',
  Lead:                 'Subscribe',
  CompleteRegistration: 'CompleteRegistration',
  Contact:              'Contact',
  SubmitForm:           'SubmitForm',
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!TOKEN) {
    return NextResponse.json({ ok: false, reason: 'TikTok Events API not configured' }, { status: 200 })
  }

  let body: TikTokCapiBody
  try { body = (await req.json()) as TikTokCapiBody }
  catch { return NextResponse.json({ ok: false }, { status: 400 }) }

  const guardError = capiGuard(req, body.event)
  if (guardError) return NextResponse.json({ ok: false, reason: guardError }, { status: 403 })

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? ''
  const ua = req.headers.get('user-agent') ?? ''

  const contact: Record<string, string> = {}
  if (body.email) contact['email'] = await sha256(body.email)
  if (body.phone) contact['phone_number'] = await sha256(body.phone.replace(/\D/g, ''))

  const tiktokEvent = EVENT_MAP[body.event] ?? body.event

  const payload = {
    pixel_code:  PIXEL_ID,
    event:       tiktokEvent,
    event_id:    body.eventId,
    timestamp:   new Date().toISOString(),
    context: {
      page:        { url: body.eventSourceUrl },
      ip:          ip,
      user_agent:  ua,
      ...(body.ttclid && { ad: { callback: body.ttclid } }),
    },
    properties: {
      ...(body.properties?.value     !== undefined && { value: body.properties.value, currency: body.properties.currency ?? 'USD' }),
      ...(body.properties?.content_id  && { content_id: body.properties.content_id }),
      ...(body.properties?.content_name && { content_name: body.properties.content_name }),
    },
    ...(Object.keys(contact).length && { user: contact }),
  }

  try {
    const res = await fetch(API_URL, {
      method:  'POST',
      headers: {
        'Access-Token': TOKEN,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })
    const json = await res.json() as Record<string, unknown>
    return NextResponse.json({ ok: true, tiktok: json })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'unknown'
    return NextResponse.json({ ok: false, error: msg }, { status: 500 })
  }
}

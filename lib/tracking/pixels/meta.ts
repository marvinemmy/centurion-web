// Meta Pixel — client-side events + server-side CAPI call in parallel
// Each event gets a unique event_id for deduplication between client and server.

import { uuidv4 }          from '@/lib/tracking/visitor'
import { getAttribution }  from '@/lib/analytics/attribution'

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void
    _fbq?: unknown
  }
}

const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? ''

// ── Pixel loader ──────────────────────────────────────────────────────────────

export function loadMetaPixel(): void {
  if (typeof window === 'undefined' || !PIXEL_ID || window.fbq) return
  ;(function(f: Window, b: Document, e: string, v: string) {
    interface FbqFn {
      (...args: unknown[]): void
      callMethod?: (...args: unknown[]) => void
      queue:       unknown[]
      loaded:      boolean
      version:     string
      push:        (...args: unknown[]) => void
    }
    if ((f as Window & { fbq?: FbqFn }).fbq) return
    const n: FbqFn = function(...args: unknown[]) {
      if (n.callMethod) { n.callMethod(...args) } else { n.queue.push(args) }
    } as FbqFn
    n.queue   = []
    n.loaded  = true
    n.version = '2.0'
    n.push    = n
    ;(f as Window & { fbq: FbqFn; _fbq: FbqFn }).fbq = n
    ;(f as Window & { _fbq: FbqFn })._fbq             = n
    const t = b.createElement(e) as HTMLScriptElement
    t.async = true
    t.src   = v
    const s = b.getElementsByTagName(e)[0]
    s.parentNode?.insertBefore(t, s)
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js')

  window.fbq!('init', PIXEL_ID)
  window.fbq!('track', 'PageView')
}

// ── Advanced matching ─────────────────────────────────────────────────────────

export interface MetaUserData {
  email?:   string   // plain — hashed server-side
  phone?:   string
  firstName?: string
  lastName?:  string
  city?:    string
  country?: string
  zipCode?: string
}

// ── Event fire ────────────────────────────────────────────────────────────────

export interface MetaEventParams {
  value?:       number
  currency?:    string
  contentIds?:  string[]
  contentType?: string
  orderId?:     string
  userData?:    MetaUserData
}

export type MetaStandardEvent =
  | 'PageView'
  | 'ViewContent'
  | 'AddToCart'
  | 'InitiateCheckout'
  | 'Purchase'
  | 'Lead'
  | 'CompleteRegistration'

export function fireMetaEvent(
  event:    MetaStandardEvent,
  params:   MetaEventParams = {},
): void {
  if (typeof window === 'undefined' || !window.fbq) return

  const eventId  = uuidv4()
  const attr     = getAttribution()
  const fbp      = document.cookie.match(/_fbp=([^;]+)/)?.[1] ?? undefined
  const fbc      = attr?.fbclid ? `fb.1.${Date.now()}.${attr.fbclid}` : undefined

  // ── Client pixel ─────────────────────────────────────────────────────────
  window.fbq('track', event, {
    ...(params.value     !== undefined && { value: params.value, currency: params.currency ?? 'USD' }),
    ...(params.contentIds && { content_ids: params.contentIds, content_type: params.contentType ?? 'product' }),
    ...(params.orderId   && { order_id: params.orderId }),
    eventID: eventId,
  })

  // ── Server CAPI (parallel, fire-and-forget) ───────────────────────────────
  fetch('/api/capi/meta', {
    method:    'POST',
    headers:   { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({
      event,
      eventId,
      eventSourceUrl: window.location.href,
      fbp,
      fbc,
      userData: params.userData,
      customData: {
        value:        params.value,
        currency:     params.currency ?? 'USD',
        content_ids:  params.contentIds,
        content_type: params.contentType,
        order_id:     params.orderId,
      },
    }),
  }).catch(() => { /* non-fatal */ })
}

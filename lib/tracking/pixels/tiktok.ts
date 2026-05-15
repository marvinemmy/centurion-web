// TikTok Pixel + Events API

import { uuidv4 }         from '@/lib/tracking/visitor'
import { getAttribution } from '@/lib/analytics/attribution'

declare global {
  interface Window {
    ttq?: {
      load:        (pixelId: string) => void
      page:        () => void
      track:       (event: string, params?: Record<string, unknown>) => void
      identify:    (params: Record<string, unknown>) => void
      instance:    (pixelId: string) => Window['ttq']
      _i:          Record<string, unknown>
      _o:          Record<string, unknown>
    }
  }
}

const PIXEL_ID = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID ?? ''

// ── Pixel loader ──────────────────────────────────────────────────────────────

export function loadTikTokPixel(): void {
  if (typeof window === 'undefined' || !PIXEL_ID || window.ttq) return

  const script = document.createElement('script')
  script.async = true
  script.src   = 'https://analytics.tiktok.com/i18n/pixel/events.js'
  document.head.appendChild(script)

  // Stub until SDK loads
  const queue: unknown[][] = []
  const stub = new Proxy({} as NonNullable<Window['ttq']>, {
    get: (_t, prop: string) => {
      if (prop === 'load')  return (id: string) => { stub._i = { ...stub._i, [id]: [] }; stub._o = { ...stub._o, [id]: {} } }
      if (prop === '_i')    return {}
      if (prop === '_o')    return {}
      return (...args: unknown[]) => { queue.push([prop, ...args]) }
    },
  })
  window.ttq = stub as unknown as Window['ttq']

  script.onload = () => {
    if (window.ttq) {
      window.ttq.load(PIXEL_ID)
      window.ttq.page()
      queue.forEach(([method, ...args]) => {
        if (typeof method === 'string' && window.ttq && method in window.ttq) {
          (window.ttq[method as keyof Window['ttq']] as (...a: unknown[]) => void)(...args)
        }
      })
    }
  }
}

// ── Event fire ────────────────────────────────────────────────────────────────

export type TikTokEvent =
  | 'PageView'
  | 'ViewContent'
  | 'AddToCart'
  | 'InitiateCheckout'
  | 'CompletePayment'
  | 'Subscribe'
  | 'Contact'
  | 'SubmitForm'

export interface TikTokEventParams {
  value?:      number
  currency?:   string
  contentId?:  string
  contentName?: string
  email?:      string
  phone?:      string
}

export function fireTikTokEvent(event: TikTokEvent, params: TikTokEventParams = {}): void {
  if (typeof window === 'undefined') return

  const eventId = uuidv4()
  const attr    = getAttribution()

  // Client pixel
  window.ttq?.track(event, {
    ...(params.value     !== undefined && { value: params.value, currency: params.currency ?? 'USD' }),
    ...(params.contentId  && { content_id: params.contentId, content_name: params.contentName }),
    event_id: eventId,
  })

  // Server CAPI (parallel)
  fetch('/api/capi/tiktok', {
    method:    'POST',
    headers:   { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({
      event,
      eventId,
      eventSourceUrl: window.location.href,
      ttclid:         attr?.ttclid,
      email:          params.email,
      phone:          params.phone,
      properties: {
        value:    params.value,
        currency: params.currency ?? 'USD',
        content_id:   params.contentId,
        content_name: params.contentName,
      },
    }),
  }).catch(() => { /* non-fatal */ })
}

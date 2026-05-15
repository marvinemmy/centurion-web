// Google — GA4 + Google Ads Enhanced Conversions
// Uses gtag() already loaded via GTM. Sends enhanced conversion data with hashed PII.

import { uuidv4 }         from '@/lib/tracking/visitor'
import { getAttribution } from '@/lib/analytics/attribution'

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

const GA4_ID   = process.env.NEXT_PUBLIC_GA4_ID  ?? ''
const GADS_ID  = process.env.NEXT_PUBLIC_GADS_ID ?? ''

function gtag(...args: unknown[]): void {
  if (typeof window === 'undefined') return
  ;(window as Window & { dataLayer: unknown[] }).dataLayer =
    (window as Window & { dataLayer?: unknown[] }).dataLayer ?? []
  ;(window as Window & { dataLayer: unknown[] }).dataLayer.push(args)
}

// ── SHA-256 for Enhanced Conversions ─────────────────────────────────────────

async function sha256(value: string): Promise<string> {
  const buf  = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value.trim().toLowerCase()))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

// ── GA4 events ────────────────────────────────────────────────────────────────

export function trackPageView(pageTitle: string, pagePath: string): void {
  gtag('event', 'page_view', {
    page_title:    pageTitle,
    page_location: `${window.location.origin}${pagePath}`,
    send_to:       GA4_ID,
  })
}

export interface Ga4PurchaseParams {
  transactionId: string
  value:         number
  currency?:     string
  items?:        Array<{ id: string; name: string; price: number; quantity?: number }>
}

export function trackPurchase(params: Ga4PurchaseParams): void {
  gtag('event', 'purchase', {
    transaction_id: params.transactionId,
    value:          params.value,
    currency:       params.currency ?? 'USD',
    items:          params.items ?? [],
    send_to:        GA4_ID,
  })
}

export function trackBeginCheckout(value: number, planName: string): void {
  gtag('event', 'begin_checkout', {
    value,
    currency: 'USD',
    items:    [{ item_id: planName, item_name: planName, price: value, quantity: 1 }],
    send_to:  GA4_ID,
  })
}

export function trackViewItem(value: number, itemName: string): void {
  gtag('event', 'view_item', {
    value,
    currency: 'USD',
    items:    [{ item_id: itemName, item_name: itemName, price: value, quantity: 1 }],
    send_to:  GA4_ID,
  })
}

export function trackSignUp(method: string = 'email'): void {
  gtag('event', 'sign_up', { method, send_to: GA4_ID })
}

export function trackLogin(method: string = 'email'): void {
  gtag('event', 'login', { method, send_to: GA4_ID })
}

// ── Google Ads conversion with Enhanced Conversions ──────────────────────────

export interface GadsConversionParams {
  conversionLabel: string    // AW-XXXXXXX/XXXXXXXXXXX
  value?:          number
  currency?:       string
  transactionId?:  string
  email?:          string    // will be hashed
  phone?:          string    // will be hashed
  firstName?:      string
  lastName?:       string
}

export async function trackGadsConversion(params: GadsConversionParams): Promise<void> {
  const eventId = uuidv4()
  const attr    = getAttribution()

  // Enhanced conversions — hash PII before sending
  const userData: Record<string, string> = {}
  if (params.email)     userData['sha256_email_address'] = await sha256(params.email)
  if (params.phone)     userData['sha256_phone_number']  = await sha256(params.phone.replace(/\s/g,''))
  if (params.firstName) userData['address.first_name']   = params.firstName.toLowerCase()
  if (params.lastName)  userData['address.last_name']    = params.lastName.toLowerCase()

  gtag('event', 'conversion', {
    send_to:        `${GADS_ID}/${params.conversionLabel}`,
    value:          params.value,
    currency:       params.currency ?? 'USD',
    transaction_id: params.transactionId ?? eventId,
    ...(attr?.gclid && { gclid: attr.gclid }),
    ...(Object.keys(userData).length && { user_data: userData }),
  })

  // Parallel server-side Enhanced Conversions API call
  fetch('/api/capi/google', {
    method:    'POST',
    headers:   { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({
      conversionLabel: params.conversionLabel,
      eventId,
      value:           params.value,
      currency:        params.currency ?? 'USD',
      transactionId:   params.transactionId,
      email:           params.email,
      phone:           params.phone,
      gclid:           attr?.gclid,
      gbraid:          attr?.gbraid,
      wbraid:          attr?.wbraid,
    }),
  }).catch(() => { /* non-fatal */ })
}

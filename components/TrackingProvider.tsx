'use client'

// TrackingProvider — boots all tracking after consent is granted
// Loads pixels only when ad_storage = granted (GDPR compliant)
// Visitor ID is initialised unconditionally (functional, not advertising)

import { useEffect } from 'react'
import { getStoredConsent }  from '@/lib/analytics/consent'
import { getVisitorId }      from '@/lib/tracking/visitor'
import { loadMetaPixel }     from '@/lib/tracking/pixels/meta'
import { loadTikTokPixel }   from '@/lib/tracking/pixels/tiktok'
import { loadLinkedInPixel } from '@/lib/tracking/pixels/linkedin'

const META_PIXEL_ID    = process.env.NEXT_PUBLIC_META_PIXEL_ID    ?? ''
const TIKTOK_PIXEL_ID  = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID  ?? ''
const LINKEDIN_PARTNER = process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID ?? ''

export default function TrackingProvider() {
  useEffect(() => {
    // 1 — Always init visitor ID (first-party functional, no ad consent needed)
    getVisitorId().catch(() => { /* non-fatal */ })

    // 2 — Advertising pixels: only if ad_storage granted
    const consent = getStoredConsent()
    const adsOk   = consent?.ad_storage === 'granted'

    if (adsOk) {
      if (META_PIXEL_ID)    loadMetaPixel()
      if (TIKTOK_PIXEL_ID)  loadTikTokPixel()
      if (LINKEDIN_PARTNER) loadLinkedInPixel()
    }

    // 3 — Listen for consent updates (user accepts after initial deny)
    const onConsentUpdate = (e: CustomEvent<{ ad_storage?: string }>) => {
      if (e.detail.ad_storage === 'granted') {
        if (META_PIXEL_ID    && !window.fbq)    loadMetaPixel()
        if (TIKTOK_PIXEL_ID  && !window.ttq)    loadTikTokPixel()
        if (LINKEDIN_PARTNER && !window.lintrk) loadLinkedInPixel()
      }
    }

    window.addEventListener('mv:consentUpdate', onConsentUpdate as EventListener)
    return () => window.removeEventListener('mv:consentUpdate', onConsentUpdate as EventListener)
  }, [])

  return null
}

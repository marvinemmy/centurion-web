'use client'

// TrackingProvider — boots all tracking after consent is granted
// Loads pixels only when ad_storage = granted (GDPR compliant)
// Visitor ID is initialised unconditionally (functional, not advertising)

import { useEffect } from 'react'
import { getStoredConsent }  from '@/lib/analytics/consent'
import { getVisitorId }  from '@/lib/tracking/visitor'
import { loadMetaPixel } from '@/lib/tracking/pixels/meta'

const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? ''

export default function TrackingProvider() {
  useEffect(() => {
    getVisitorId().catch(() => { /* non-fatal */ })

    const consent = getStoredConsent()
    const adsOk   = consent?.ad_storage === 'granted'

    if (adsOk && META_PIXEL_ID) loadMetaPixel()

    const onConsentUpdate = (e: CustomEvent<{ ad_storage?: string }>) => {
      if (e.detail.ad_storage === 'granted') {
        if (META_PIXEL_ID && !window.fbq) loadMetaPixel()
      }
    }

    window.addEventListener('mv:consentUpdate', onConsentUpdate as EventListener)
    return () => window.removeEventListener('mv:consentUpdate', onConsentUpdate as EventListener)
  }, [])

  return null
}

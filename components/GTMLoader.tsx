'use client'

import { useEffect } from 'react'
import { captureAttribution } from '@/lib/analytics/attribution'
import { restoreConsent } from '@/lib/analytics/consent'

interface Props { gtmId: string }

export default function GTMLoader({ gtmId }: Props) {
  useEffect(() => {
    // Restore stored consent before GTM fires
    restoreConsent()

    // Capture UTM / gclid attribution on landing
    captureAttribution()

    // Track route changes for SPA page_view
    const handleRouteChange = () => {
      window.dataLayer = window.dataLayer ?? []
      window.dataLayer.push({
        event:         'page_view',
        page_location: window.location.href,
        page_title:    document.title,
      })
    }

    window.addEventListener('popstate', handleRouteChange)
    return () => window.removeEventListener('popstate', handleRouteChange)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // No markup — this component is purely functional
  return null
}

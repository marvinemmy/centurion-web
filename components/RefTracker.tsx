'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

export default function RefTracker() {
  const searchParams = useSearchParams()

  useEffect(() => {
    const ref = searchParams.get('ref')
    if (!ref) return

    // Valider format : alphanumérique + tirets uniquement
    const code = ref.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 20)
    if (!code) return

    try {
      // Déduplication : ne pas renvoyer si déjà reporté ce code dans les 24h
      const sentKey = `mvn_ref_sent_${code}`
      const lastSent = sessionStorage.getItem(sentKey)
      const now = Date.now()
      if (lastSent && now - parseInt(lastSent) < 86_400_000) return

      sessionStorage.setItem('mvn_ref', code)
      sessionStorage.setItem(sentKey, String(now))
    } catch {}

    // Fire-and-forget — failures are silently ignored
    fetch('/api/affiliate/ref', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    }).catch(() => {})
  }, [searchParams])

  return null
}

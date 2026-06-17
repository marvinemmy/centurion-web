'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

export default function RefTracker() {
  const searchParams = useSearchParams()

  useEffect(() => {
    const ref = searchParams.get('ref')
    if (!ref) return

    const code = ref.trim().toUpperCase().slice(0, 20)
    if (!code) return

    // Persist so checkout can attribute the referral even after navigation
    try {
      sessionStorage.setItem('mvn_ref', code)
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

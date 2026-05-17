'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { trackGadsConversion, trackPurchase } from '@/lib/tracking/pixels/google'

const PLAN_PRICES: Record<string, number> = { lifetime: 597, monthly: 47 }
const PLAN_LABELS: Record<string, string> = {
  lifetime: process.env.NEXT_PUBLIC_GADS_LABEL_LIFETIME ?? process.env.NEXT_PUBLIC_GADS_LABEL_PURCHASE ?? '',
  monthly:  process.env.NEXT_PUBLIC_GADS_LABEL_MONTHLY  ?? process.env.NEXT_PUBLIC_GADS_LABEL_PURCHASE ?? '',
}

export default function CheckoutSuccess() {
  const fired = useRef(false)

  useEffect(() => {
    if (fired.current) return

    const params = new URLSearchParams(window.location.search)
    if (params.get('redirect_status') !== 'succeeded') return

    fired.current = true

    const paymentIntentId = params.get('payment_intent') ?? undefined

    let email: string | undefined
    let plan: string | undefined
    try {
      const stored = sessionStorage.getItem('_mv_checkout')
      if (stored) {
        const parsed = JSON.parse(stored) as { email?: string; plan?: string }
        email = parsed.email
        plan  = parsed.plan
        sessionStorage.removeItem('_mv_checkout')
      }
    } catch { /* ignore */ }

    const value = PLAN_PRICES[plan ?? ''] ?? 0

    // GA4 purchase event
    trackPurchase({
      transactionId: paymentIntentId ?? crypto.randomUUID(),
      value,
      currency: 'USD',
      items: [{ id: plan ?? 'unknown', name: plan === 'lifetime' ? 'Lifetime Access' : 'Monthly Access', price: value, quantity: 1 }],
    })

    // Google Ads conversion + Enhanced Conversions (hashed email via CAPI)
    const gadsLabel = PLAN_LABELS[plan ?? ''] ?? ''
    if (gadsLabel) {
      trackGadsConversion({
        conversionLabel: gadsLabel,
        value,
        currency:      'USD',
        transactionId: paymentIntentId,
        email,
      }).catch(() => { /* non-fatal */ })
    }
  }, [])

  return (
    <>
      <div className="success-shell">
        <div className="success-card glass-card">
          <div className="success-icon">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <circle cx="20" cy="20" r="19" stroke="var(--gold2)" strokeWidth="1.5"/>
              <path d="M12 20l5.5 5.5L28 14" stroke="var(--gold2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="eyebrow">PAYMENT CONFIRMED</span>
          <h1>Welcome to<br /><em className="grad-text">Marcus Vance.</em></h1>
          <p>
            Your payment was successful. We&apos;ve sent a <strong>magic link</strong> to your inbox —
            click it to set your password and access your courses instantly.
          </p>
          <p className="success-hint">
            Can&apos;t find it? Check your spam folder. Already have an account?{' '}
            <Link href="/login" className="success-link">Sign in here →</Link>
          </p>
        </div>
      </div>
      <style>{`
        .success-shell { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 40px 24px; }
        .success-card { max-width: 500px; width: 100%; padding: 60px 48px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 16px; }
        .success-icon { width: 80px; height: 80px; border-radius: 50%; background: rgba(196,150,58,.06); display: flex; align-items: center; justify-content: center; margin-bottom: 8px; }
        .success-card h1 { font-family: var(--H); font-size: clamp(32px,5vw,52px); font-weight: 900; letter-spacing: -.04em; line-height: .95; margin: 0; }
        .success-card p { font-size: 15px; color: var(--muted); line-height: 1.7; max-width: 380px; margin: 0; }
        .success-hint { font-size: 13px; }
        .success-link { color: var(--gold2); text-decoration: none; font-weight: 600; }
        .success-link:hover { text-decoration: underline; }
      `}</style>
    </>
  )
}

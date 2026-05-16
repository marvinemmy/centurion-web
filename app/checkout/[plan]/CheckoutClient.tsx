'use client'

import { useState } from 'react'
import Link from 'next/link'
import { type PlanKey, PLANS } from '@/lib/stripe'
import PriceDisplay from '@/components/PriceDisplay'

interface Props {
  plan: PlanKey
  planConfig: typeof PLANS[PlanKey]
}

export default function CheckoutClient({ plan, planConfig }: Props) {
  const [loading, setLoading] = useState<'stripe' | 'crypto' | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  async function handleStripe() {
    setLoading('stripe')
    setErrorMsg(null)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      const { url, error } = await res.json()
      if (error) { setErrorMsg(error); setLoading(null); return }
      window.location.href = url
    } catch {
      setErrorMsg('Network error. Please try again.')
      setLoading(null)
    }
  }

  async function handleCrypto() {
    setLoading('crypto')
    setErrorMsg(null)
    try {
      const res = await fetch('/api/crypto-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      const { url, error } = await res.json()
      if (error) { setErrorMsg(error); setLoading(null); return }
      window.location.href = url
    } catch {
      setErrorMsg('Network error. Please try again.')
      setLoading(null)
    }
  }

  return (
    <>
      <div className="checkout-shell">
        <div className="checkout-bg">
          <div className="checkout-bg-grad" />
        </div>
        <div className="checkout-panel">
          <Link href="/pricing" className="back-link" style={{ marginBottom: 32 }}>← Back to pricing</Link>

          <div className="co-plan glass-card">
            <div className="co-plan-head">
              <span className="co-plan-name cat-num">{plan.toUpperCase()} PLAN</span>
              <div className="co-plan-price"><PriceDisplay amount={planConfig.price} /></div>
              <p className="co-plan-desc">{planConfig.description}</p>
            </div>
            <div className="co-plan-features">
              {plan === 'monthly' && ['All 1,000+ courses, unlimited access', 'New courses added regularly', 'Community access', 'Cancel anytime — no commitment', 'Instant activation'].map(f => <div key={f} className="co-feat"><span>✓</span>{f}</div>)}
              {plan === 'lifetime' && ['All 1,000+ courses, forever', 'All future courses included', 'Lifetime updates', 'Priority support + Elite community', '30-day money-back guarantee'].map(f => <div key={f} className="co-feat"><span>✓</span>{f}</div>)}
            </div>
          </div>

          <div className="co-methods glass-card">
            <h3 className="co-methods-title">Choose payment method</h3>
            {errorMsg && (
              <div className="co-error">{errorMsg}</div>
            )}

            <button
              className="co-method-btn co-stripe"
              onClick={handleStripe}
              disabled={!!loading}
            >
              {loading === 'stripe' ? (
                <span className="co-loading" />
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <rect x="1" y="4" width="18" height="12" rx="2" stroke="currentColor" strokeWidth="1.4"/>
                    <path d="M1 8h18" stroke="currentColor" strokeWidth="1.4"/>
                  </svg>
                  <span>Pay with card</span>
                  <span className="co-method-sub">Visa, Mastercard, Amex, Apple Pay</span>
                </>
              )}
            </button>

            <div className="co-divider"><span>or</span></div>

            <button
              className="co-method-btn co-crypto"
              onClick={handleCrypto}
              disabled={!!loading}
            >
              {loading === 'crypto' ? (
                <span className="co-loading" />
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="1.4"/>
                    <path d="M7 10h6M10 7v6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                  </svg>
                  <span>Pay with crypto</span>
                  <span className="co-method-sub">BTC, ETH, USDT, USDC and more</span>
                </>
              )}
            </button>
          </div>

          {plan === 'lifetime' && (
            <p className="co-guarantee">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{flexShrink:0}}>
                <path d="M7 1L1 3.5v5c0 3.3 2.5 6.3 6 7 3.5-.7 6-3.7 6-7v-5L7 1z" stroke="var(--gold2)" strokeWidth="1.1" fill="rgba(196,150,58,0.06)"/>
              </svg>
              30-day money-back guarantee — lifetime plan only.
            </p>
          )}
          {plan === 'monthly' && (
            <p className="co-guarantee" style={{color:'var(--dim)'}}>
              Monthly plan — cancel anytime from your dashboard.
            </p>
          )}
        </div>
      </div>

      <style>{`
        .checkout-shell { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 60px 24px; position: relative; }
        .checkout-bg { position: fixed; inset: 0; z-index: 0; pointer-events: none; }
        .checkout-bg-grad { position: absolute; inset: 0; background: radial-gradient(ellipse 50% 50% at 50% 0%, rgba(196,150,58,0.07) 0%, transparent 60%); }
        .checkout-panel { position: relative; z-index: 1; width: 100%; max-width: 480px; display: flex; flex-direction: column; gap: 16px; padding-top: 80px; }
        .co-plan { padding: 32px; }
        .co-plan-head { margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid var(--border); }
        .co-plan-name { letter-spacing: .12em; color: var(--gold2); margin-bottom: 8px; display: block; }
        .co-plan-price { font-family: var(--H); font-size: clamp(36px,6vw,56px); font-weight: 900; letter-spacing: -.04em; color: var(--fg); }
        .co-plan-desc { font-size: 13px; color: var(--muted); margin: 8px 0 0; }
        .co-plan-features { display: flex; flex-direction: column; gap: 10px; }
        .co-feat { display: flex; gap: 10px; font-size: 13px; color: var(--muted); align-items: center; }
        .co-feat span { color: var(--gold2); font-weight: 700; flex-shrink: 0; }
        .co-methods { padding: 28px; display: flex; flex-direction: column; gap: 12px; }
        .co-methods-title { font-family: var(--H); font-size: 15px; font-weight: 800; margin: 0 0 4px; }
        .co-method-btn {
          display: flex; align-items: center; gap: 12px;
          background: var(--glass); border: 1px solid var(--border);
          border-radius: 10px; padding: 16px 20px;
          cursor: pointer; transition: border-color .2s, background .2s;
          color: var(--fg); text-align: left; width: 100%;
          position: relative;
        }
        .co-method-btn:hover { border-color: rgba(196,150,58,.3); background: var(--glass2); }
        .co-method-btn:disabled { opacity: .6; cursor: not-allowed; }
        .co-stripe { }
        .co-crypto { }
        .co-method-btn span:not(.co-method-sub):not(.co-loading) { font-family: var(--H); font-size: 14px; font-weight: 700; }
        .co-method-sub { font-size: 11px; color: var(--muted); margin-left: auto; white-space: nowrap; }
        .co-loading { display: inline-block; width: 18px; height: 18px; border: 2px solid var(--border2); border-top-color: var(--gold2); border-radius: 50%; animation: spin .7s linear infinite; margin: 0 auto; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .co-divider { display: flex; align-items: center; gap: 12px; }
        .co-divider::before, .co-divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }
        .co-divider span { font-family: var(--MONO); font-size: 9px; letter-spacing: .12em; color: var(--dim); }
        .co-error { font-size: 13px; color: #f87171; background: rgba(248,113,113,.08); border: 1px solid rgba(248,113,113,.2); border-radius: 8px; padding: 10px 14px; line-height: 1.4; }
        .co-guarantee { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--muted); text-align: center; justify-content: center; }
        .back-link { display: inline-block; font-family: var(--MONO); font-size: 10px; letter-spacing: .12em; color: var(--muted); text-decoration: none; transition: color .2s; }
        .back-link:hover { color: var(--gold2); }
      `}</style>
    </>
  )
}

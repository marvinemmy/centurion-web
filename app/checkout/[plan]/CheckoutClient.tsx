'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { loadStripe, type Appearance } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { type PlanKey, PLANS } from '@/lib/stripe'
import PriceDisplay from '@/components/PriceDisplay'

const stripePromise = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)
  : null

const appearance: Appearance = {
  theme: 'night',
  variables: {
    colorPrimary: '#C4963A',
    colorBackground: '#0f1014',
    colorText: '#f2f2f2',
    colorDanger: '#f87171',
    borderRadius: '10px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    spacingUnit: '4px',
  },
  rules: {
    '.Input': { borderColor: '#1e2026', backgroundColor: '#0a0c0f' },
    '.Input:focus': { borderColor: 'rgba(196,150,58,.4)', boxShadow: '0 0 0 2px rgba(196,150,58,.08)' },
    '.Label': { color: '#797d82', fontSize: '11px', letterSpacing: '.08em', textTransform: 'uppercase' },
  },
}

// ── Inner payment form (must be inside <Elements>) ───────────────────────────

interface PaymentFormProps {
  plan: PlanKey
  email: string
  onBack: () => void
}

function PaymentForm({ plan, email, onBack }: PaymentFormProps) {
  const stripe = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!stripe || !elements) return
    setLoading(true)
    setError(null)

    // Save checkout context so success page can fire conversion
    try {
      sessionStorage.setItem('_mv_checkout', JSON.stringify({ email, plan }))
    } catch { /* ignore */ }

    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/checkout/success`,
        receipt_email: email,
      },
    })

    // Only reaches here on error — success redirects automatically
    if (stripeError) {
      setError(stripeError.message ?? 'Payment failed. Please try again.')
      setLoading(false)
    }
  }

  const label = plan === 'monthly' ? 'Subscribe — $47 / month' : 'Pay $597 — Lifetime Access'

  return (
    <form onSubmit={handleSubmit} className="co-payment-form">
      <div className="co-email-row">
        <span className="co-email-label">Paying as</span>
        <span className="co-email-val">{email}</span>
        <button type="button" className="co-email-change" onClick={onBack}>Change</button>
      </div>

      <PaymentElement options={{ layout: 'tabs' }} />

      {error && <div className="co-error">{error}</div>}

      <button type="submit" disabled={!stripe || loading} className="co-pay-btn">
        {loading ? <span className="co-loading" /> : label}
      </button>

      <div className="co-secure">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ flexShrink: 0 }}>
          <rect x="2" y="5" width="8" height="6" rx="1.5" stroke="#797d82" strokeWidth="1.1"/>
          <path d="M4 5V3.5a2 2 0 0 1 4 0V5" stroke="#797d82" strokeWidth="1.1"/>
        </svg>
        <span>Paiement 100% sécurisé via Stripe</span>
        <Image src="/powered-by-stripe.svg" alt="Powered by Stripe" width={70} height={22} style={{ opacity: .65 }} />
      </div>
    </form>
  )
}

// ── Main checkout component ───────────────────────────────────────────────────

interface Props {
  plan: PlanKey
  planConfig: typeof PLANS[PlanKey]
}

export default function CheckoutClient({ plan, planConfig }: Props) {
  const [stage, setStage] = useState<'email' | 'payment'>('email')
  const [email, setEmail] = useState('')
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      // Lire le code affilié depuis le cookie mv_aff (posé par le middleware)
      const affCode = document.cookie.split('; ').find(r => r.startsWith('mv_aff='))?.split('=')[1]

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, email, ...(affCode ? { affiliateCode: affCode } : {}) }),
      })
      const data = await res.json() as { clientSecret?: string; error?: string }
      if (data.error) { setError(data.error); setLoading(false); return }
      setClientSecret(data.clientSecret!)
      setStage('payment')
    } catch {
      setError('Network error. Please try again.')
    }
    setLoading(false)
  }

  const monthlyFeatures = [
    'All 1,000+ courses, unlimited access',
    'New courses added regularly',
    'Community access',
    'Cancel anytime — no commitment',
    'Instant activation',
  ]
  const lifetimeFeatures = [
    'All 1,000+ courses, forever',
    'All future courses included',
    'Lifetime updates',
    'Priority support + Elite community',
    '30-day money-back guarantee',
  ]
  const features = plan === 'monthly' ? monthlyFeatures : lifetimeFeatures

  return (
    <>
      <div className="checkout-shell">
        <div className="checkout-bg">
          <div className="checkout-bg-grad" />
        </div>
        <div className="checkout-panel">
          <Link href="/pricing" className="back-link">← Back to pricing</Link>

          {/* Plan summary card */}
          <div className="co-plan glass-card">
            <div className="co-plan-head">
              <span className="co-plan-name cat-num">{plan.toUpperCase()} PLAN</span>
              <div className="co-plan-price"><PriceDisplay amount={planConfig.price} /></div>
              <p className="co-plan-desc">{planConfig.description}</p>
            </div>
            <div className="co-plan-features">
              {features.map(f => (
                <div key={f} className="co-feat"><span>✓</span>{f}</div>
              ))}
            </div>
          </div>

          {/* Payment area */}
          <div className="co-methods glass-card">
            {stage === 'email' && (
              <>
                <h3 className="co-methods-title">Your email address</h3>
                <p className="co-methods-sub">Used to create your account and send your access link.</p>
                {error && <div className="co-error">{error}</div>}
                <form onSubmit={handleEmailSubmit} className="co-email-form">
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="co-email-input"
                    autoFocus
                    autoComplete="email"
                  />
                  <button type="submit" disabled={loading} className="co-continue-btn">
                    {loading ? <span className="co-loading" /> : 'Continue to payment →'}
                  </button>
                </form>
              </>
            )}

            {stage === 'payment' && clientSecret && stripePromise && (
              <Elements stripe={stripePromise} options={{ clientSecret, appearance }}>
                <PaymentForm plan={plan} email={email} onBack={() => { setStage('email'); setClientSecret(null) }} />
              </Elements>
            )}

            {stage === 'payment' && !stripePromise && (
              <div className="co-error">Payment service is not configured. Please contact support.</div>
            )}
          </div>

          {plan === 'lifetime' && (
            <p className="co-guarantee">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
                <path d="M7 1L1 3.5v5c0 3.3 2.5 6.3 6 7 3.5-.7 6-3.7 6-7v-5L7 1z" stroke="var(--gold2)" strokeWidth="1.1" fill="rgba(196,150,58,0.06)"/>
              </svg>
              30-day money-back guarantee — lifetime plan only.
            </p>
          )}
          {plan === 'monthly' && (
            <p className="co-guarantee" style={{ color: 'var(--dim)' }}>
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

        .co-methods { padding: 28px; display: flex; flex-direction: column; gap: 16px; }
        .co-methods-title { font-family: var(--H); font-size: 15px; font-weight: 800; margin: 0; }
        .co-methods-sub { font-size: 13px; color: var(--muted); margin: -4px 0 0; line-height: 1.5; }

        /* Email stage */
        .co-email-form { display: flex; flex-direction: column; gap: 10px; }
        .co-email-input {
          width: 100%; background: #0a0c0f; border: 1px solid #1e2026;
          border-radius: 10px; padding: 14px 16px;
          font-size: 15px; color: var(--fg); outline: none;
          transition: border-color .2s, box-shadow .2s;
          font-family: inherit;
        }
        .co-email-input::placeholder { color: var(--dim); }
        .co-email-input:focus { border-color: rgba(196,150,58,.4); box-shadow: 0 0 0 2px rgba(196,150,58,.08); }
        .co-continue-btn {
          width: 100%; background: linear-gradient(135deg,#C4963A,#E8B84B); color: #000;
          border: none; border-radius: 10px; padding: 16px;
          font-family: var(--H); font-size: 15px; font-weight: 800;
          cursor: pointer; transition: opacity .2s; letter-spacing: -.01em;
          display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .co-continue-btn:hover { opacity: .9; }
        .co-continue-btn:disabled { opacity: .6; cursor: not-allowed; }

        /* Payment stage */
        .co-payment-form { display: flex; flex-direction: column; gap: 16px; }
        .co-email-row { display: flex; align-items: center; gap: 8px; padding: 10px 14px; background: rgba(255,255,255,.03); border: 1px solid var(--border); border-radius: 8px; }
        .co-email-label { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--dim); text-transform: uppercase; }
        .co-email-val { font-size: 13px; color: var(--fg); flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .co-email-change { background: none; border: none; font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--gold2); cursor: pointer; text-transform: uppercase; padding: 0; }

        .co-pay-btn {
          width: 100%; background: linear-gradient(135deg,#C4963A,#E8B84B); color: #000;
          border: none; border-radius: 10px; padding: 18px;
          font-family: var(--H); font-size: 16px; font-weight: 800;
          cursor: pointer; transition: opacity .2s; letter-spacing: -.01em;
          display: flex; align-items: center; justify-content: center; min-height: 56px;
        }
        .co-pay-btn:hover { opacity: .9; }
        .co-pay-btn:disabled { opacity: .6; cursor: not-allowed; }

        /* Secure badge */
        .co-secure { display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; }
        .co-secure span { font-family: var(--MONO); font-size: 9px; letter-spacing: .08em; color: var(--dim); text-transform: uppercase; }

        .co-loading { display: inline-block; width: 18px; height: 18px; border: 2px solid rgba(0,0,0,.3); border-top-color: #000; border-radius: 50%; animation: spin .7s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }

        .co-error { font-size: 13px; color: #f87171; background: rgba(248,113,113,.08); border: 1px solid rgba(248,113,113,.2); border-radius: 8px; padding: 10px 14px; line-height: 1.4; }
        .co-guarantee { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--muted); text-align: center; justify-content: center; }
        .back-link { display: inline-block; font-family: var(--MONO); font-size: 10px; letter-spacing: .12em; color: var(--muted); text-decoration: none; transition: color .2s; }
        .back-link:hover { color: var(--gold2); }
      `}</style>
    </>
  )
}

'use client'

import { useState } from 'react'

interface RefundResult {
  user_email: string
  user_id: string | null
  full_name: string | null
  purchased_at: string | null
  days_since_purchase: number
  days_remaining: number
  courses_accessed: number
  status: 'ELIGIBLE' | 'INELIGIBLE_CONSUMED' | 'INELIGIBLE_EXPIRED' | 'NOT_FOUND'
  verdict: string
}

const STATUS_CONFIG = {
  ELIGIBLE:              { label: 'ELIGIBLE',         color: '#4ade80', bg: 'rgba(74,222,128,0.08)', border: 'rgba(74,222,128,0.2)' },
  INELIGIBLE_CONSUMED:   { label: 'DENIED — CONSUMED', color: '#f87171', bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.2)' },
  INELIGIBLE_EXPIRED:    { label: 'DENIED — EXPIRED',  color: '#fb923c', bg: 'rgba(251,146,60,0.08)',  border: 'rgba(251,146,60,0.2)'  },
  NOT_FOUND:             { label: 'NOT FOUND',          color: 'var(--muted)', bg: 'var(--glass)',    border: 'var(--border)'          },
}

export default function RefundCheckerPage() {
  const [email, setEmail]     = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult]   = useState<RefundResult | null>(null)
  const [error, setError]     = useState<string | null>(null)

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setResult(null)
    setError(null)

    try {
      const res = await fetch('/api/admin/refund-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Unknown error')
      setResult(json.result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  const cfg = result ? STATUS_CONFIG[result.status] : null

  return (
    <div className="rc-page">
      <div className="rc-header">
        <span className="cat-num">REFUND CONTROL — LIFETIME PLAN</span>
        <h1 className="rc-title">Refund Eligibility Checker</h1>
        <p className="rc-sub">
          Enter the customer&apos;s email to verify whether their 30-day refund request is valid.
          A refund is denied if the account accessed more than 5 courses in the 30-day window after purchase.
        </p>
      </div>

      <form onSubmit={handleCheck} className="rc-form glass-card">
        <label className="cat-num">Customer email</label>
        <div className="rc-input-row">
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="customer@example.com"
            className="rc-input"
            required
          />
          <button type="submit" className="btn-gold rc-btn" disabled={loading}>
            {loading ? 'Checking…' : 'Check eligibility →'}
          </button>
        </div>
      </form>

      {error && (
        <div className="rc-error glass-card">
          <span style={{ color: '#f87171' }}>Error: {error}</span>
        </div>
      )}

      {result && cfg && (
        <div className="rc-result glass-card" style={{ borderColor: cfg.border, background: cfg.bg }}>

          {/* Verdict banner */}
          <div className="rc-verdict" style={{ color: cfg.color, borderColor: cfg.border }}>
            <span className="rc-verdict-icon">
              {result.status === 'ELIGIBLE' ? '✓' : '✕'}
            </span>
            <div>
              <div className="rc-verdict-status cat-num" style={{ color: cfg.color }}>{cfg.label}</div>
              <div className="rc-verdict-text">{result.verdict}</div>
            </div>
          </div>

          {/* Detail grid */}
          {result.status !== 'NOT_FOUND' && (
            <div className="rc-grid">
              <div className="rc-cell">
                <span className="rc-cell-label cat-num">Customer</span>
                <span className="rc-cell-value">{result.full_name || '—'}</span>
                <span className="rc-cell-sub">{result.user_email}</span>
              </div>
              <div className="rc-cell">
                <span className="rc-cell-label cat-num">Purchase date</span>
                <span className="rc-cell-value">
                  {result.purchased_at
                    ? new Date(result.purchased_at).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })
                    : '—'}
                </span>
                <span className="rc-cell-sub">{result.days_since_purchase} days ago</span>
              </div>
              <div className="rc-cell">
                <span className="rc-cell-label cat-num">Window remaining</span>
                <span className="rc-cell-value" style={{ color: result.days_remaining > 0 ? cfg.color : '#f87171' }}>
                  {result.days_remaining} days
                </span>
                <span className="rc-cell-sub">of 30-day window</span>
              </div>
              <div className="rc-cell">
                <span className="rc-cell-label cat-num">Courses accessed</span>
                <span className="rc-cell-value" style={{ color: result.courses_accessed > 5 ? '#f87171' : cfg.color }}>
                  {result.courses_accessed} / 5
                </span>
                <span className="rc-cell-sub">in guarantee window</span>
              </div>
            </div>
          )}

          {/* Action row */}
          {result.status === 'ELIGIBLE' && (
            <div className="rc-action">
              <p className="rc-action-note">
                This customer qualifies for a full refund. Process via Stripe dashboard using payment intent ID,
                then update their <code>payments.status</code> to <code>&apos;refunded&apos;</code> and set <code>profiles.plan</code> to <code>&apos;free&apos;</code>.
              </p>
              <a
                href="https://dashboard.stripe.com/payments"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
                style={{ fontSize: '13px', padding: '10px 24px' }}
              >
                Open Stripe dashboard →
              </a>
            </div>
          )}
        </div>
      )}

      <style>{`
        .rc-page { max-width: 820px; }
        .rc-header { margin-bottom: 40px; }
        .rc-title { font-family: var(--H); font-size: clamp(28px,4vw,48px); font-weight: 900; letter-spacing: -0.04em; margin: 12px 0 10px; }
        .rc-sub { font-size: 14px; color: var(--muted); line-height: 1.7; max-width: 620px; }
        .rc-form { padding: 32px; display: flex; flex-direction: column; gap: 12px; }
        .rc-input-row { display: flex; gap: 12px; }
        .rc-input {
          flex: 1; background: rgba(255,255,255,.03); border: 1px solid var(--border);
          border-radius: 8px; padding: 12px 16px; font-family: var(--B); font-size: 14px;
          color: var(--fg); outline: none; transition: border-color .2s;
        }
        .rc-input:focus { border-color: rgba(196,150,58,.4); }
        .rc-input::placeholder { color: var(--dim); }
        .rc-btn { white-space: nowrap; font-size: 13px; padding: 12px 28px; }
        .rc-error { padding: 20px 24px; }
        .rc-result { padding: 32px; display: flex; flex-direction: column; gap: 28px; border: 1px solid; border-radius: 16px; }
        .rc-verdict { display: flex; align-items: flex-start; gap: 16px; padding-bottom: 24px; border-bottom: 1px solid var(--border); }
        .rc-verdict-icon { font-size: 24px; font-weight: 700; line-height: 1; flex-shrink: 0; margin-top: 2px; }
        .rc-verdict-status { font-size: 10px; letter-spacing: .14em; margin-bottom: 6px; }
        .rc-verdict-text { font-size: 15px; font-weight: 600; color: var(--fg); line-height: 1.5; }
        .rc-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1px; background: var(--border); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
        .rc-cell { background: var(--bg); padding: 20px; display: flex; flex-direction: column; gap: 4px; }
        .rc-cell-label { font-size: 9px; letter-spacing: .12em; color: var(--muted); margin-bottom: 4px; }
        .rc-cell-value { font-family: var(--H); font-size: 20px; font-weight: 800; letter-spacing: -0.03em; }
        .rc-cell-sub { font-size: 11px; color: var(--muted); }
        .rc-action { padding: 20px 24px; background: rgba(74,222,128,0.04); border: 1px solid rgba(74,222,128,0.15); border-radius: 12px; display: flex; align-items: center; justify-content: space-between; gap: 24px; flex-wrap: wrap; }
        .rc-action-note { font-size: 13px; color: var(--muted); line-height: 1.7; max-width: 520px; }
        .rc-action-note code { font-family: var(--MONO); font-size: 11px; background: var(--glass); padding: 2px 6px; border-radius: 4px; color: var(--gold2); }
        @media (max-width: 700px) {
          .rc-input-row { flex-direction: column; }
          .rc-grid { grid-template-columns: 1fr 1fr; }
        }
      `}</style>
    </div>
  )
}

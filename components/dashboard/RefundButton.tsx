'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  daysRemaining: number   // days left in 30-day window
  coursesConsumed: number // courses accessed since purchase
  purchasedAt: string     // ISO date string
}

export default function RefundButton({ daysRemaining, coursesConsumed, purchasedAt }: Props) {
  const [stage, setStage]   = useState<'idle' | 'confirm' | 'loading' | 'done' | 'error'>('idle')
  const [errMsg, setErrMsg] = useState('')
  const router = useRouter()

  const eligible = daysRemaining > 0 && coursesConsumed <= 5
  if (!eligible) return null

  async function handleRefund() {
    setStage('loading')
    try {
      const res = await fetch('/api/refund/request', { method: 'POST' })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Refund failed')
      setStage('done')
      setTimeout(() => router.refresh(), 2000)
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Unknown error')
      setStage('error')
    }
  }

  if (stage === 'done') {
    return (
      <div className="rb-done">
        <span className="rb-done-icon">✓</span>
        Refund processed. Your access has been revoked and the amount will appear on your statement within 5–10 business days.
      </div>
    )
  }

  if (stage === 'error') {
    return (
      <div className="rb-error">
        <span style={{ color: '#f87171' }}>Refund failed: {errMsg}</span>
        <button className="rb-retry" onClick={() => setStage('idle')}>Try again</button>
      </div>
    )
  }

  if (stage === 'confirm') {
    return (
      <div className="rb-confirm">
        <p className="rb-confirm-text">
          This will permanently revoke your Lifetime Access and refund <strong>$597</strong> to your original payment method.
          You have accessed <strong>{coursesConsumed} course{coursesConsumed !== 1 ? 's' : ''}</strong> so far.
          This action cannot be undone.
        </p>
        <div className="rb-confirm-actions">
          <button
            className="rb-confirm-yes"
            onClick={handleRefund}
            disabled={stage === ('loading' as string)}
          >
            Yes, refund my purchase
          </button>
          <button className="rb-cancel" onClick={() => setStage('idle')}>Cancel</button>
        </div>
      </div>
    )
  }

  // Idle state — discreet trigger
  return (
    <div className="rb-wrap">
      <div className="rb-info">
        <span className="rb-pill">
          {daysRemaining} day{daysRemaining !== 1 ? 's' : ''} remaining · {coursesConsumed}/5 courses accessed
        </span>
      </div>
      <button className="rb-trigger" onClick={() => setStage('confirm')}>
        Request refund →
      </button>

      <style>{`
        .rb-wrap {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 16px 20px;
          border: 1px solid var(--border);
          border-radius: 10px;
          background: rgba(255,255,255,.015);
          flex-wrap: wrap;
        }
        .rb-info { display: flex; align-items: center; gap: 10px; }
        .rb-pill {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--muted);
          text-transform: uppercase;
        }
        .rb-trigger {
          background: none;
          border: none;
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--muted);
          cursor: pointer;
          padding: 6px 12px;
          border-radius: 6px;
          border: 1px solid var(--border);
          transition: color .2s, border-color .2s;
          white-space: nowrap;
          text-transform: uppercase;
        }
        .rb-trigger:hover { color: #f87171; border-color: rgba(248,113,113,.3); }

        .rb-confirm {
          padding: 20px 24px;
          border: 1px solid rgba(248,113,113,.25);
          border-radius: 10px;
          background: rgba(248,113,113,.04);
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .rb-confirm-text {
          font-size: 13px;
          color: var(--muted);
          line-height: 1.7;
          margin: 0;
        }
        .rb-confirm-text strong { color: var(--fg); }
        .rb-confirm-actions { display: flex; gap: 10px; flex-wrap: wrap; }
        .rb-confirm-yes {
          background: rgba(248,113,113,.12);
          border: 1px solid rgba(248,113,113,.3);
          border-radius: 8px;
          padding: 9px 20px;
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: #f87171;
          cursor: pointer;
          transition: background .2s;
          text-transform: uppercase;
        }
        .rb-confirm-yes:hover { background: rgba(248,113,113,.2); }
        .rb-confirm-yes:disabled { opacity: .5; cursor: not-allowed; }
        .rb-cancel {
          background: none;
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 9px 20px;
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--muted);
          cursor: pointer;
          transition: color .2s;
          text-transform: uppercase;
        }
        .rb-cancel:hover { color: var(--fg); }

        .rb-done {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 16px 20px;
          border: 1px solid rgba(74,222,128,.2);
          border-radius: 10px;
          background: rgba(74,222,128,.05);
          font-size: 13px;
          color: var(--muted);
          line-height: 1.6;
        }
        .rb-done-icon { color: #4ade80; font-size: 18px; flex-shrink: 0; }

        .rb-error {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 14px 20px;
          border: 1px solid rgba(248,113,113,.2);
          border-radius: 10px;
          font-size: 13px;
          flex-wrap: wrap;
        }
        .rb-retry {
          background: none; border: 1px solid var(--border); border-radius: 6px;
          padding: 5px 12px; font-family: var(--MONO); font-size: 9px;
          letter-spacing: .1em; color: var(--muted); cursor: pointer;
          text-transform: uppercase;
        }
      `}</style>
    </div>
  )
}

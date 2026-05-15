'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  CONSENT_COOKIE,
  FULL_GRANTED,
  ANALYTICS_ONLY,
  DEFAULT_DENIED,
  updateConsent,
  restoreConsent,
  getStoredConsent,
  type ConsentState,
} from '@/lib/analytics/consent'

type Panel = 'banner' | 'customize' | 'hidden'

const CATEGORIES = [
  {
    id:    'analytics_storage' as keyof ConsentState,
    label: 'Analytics',
    desc:  'Help us understand how visitors use the site (Google Analytics). No personal data sold.',
  },
  {
    id:    'ad_storage' as keyof ConsentState,
    label: 'Advertising',
    desc:  'Used to measure ad effectiveness and show relevant ads on other platforms.',
  },
  {
    id:    'functionality_storage' as keyof ConsentState,
    label: 'Functionality',
    desc:  'Remember your preferences (language, currency, session state).',
  },
]

export default function CookieBanner() {
  const [panel, setPanel]       = useState<Panel>('hidden')
  const [choices, setChoices]   = useState<Partial<ConsentState>>({})

  useEffect(() => {
    const stored = getStoredConsent()
    if (stored) {
      restoreConsent()     // re-apply stored consent to Consent Mode
    } else {
      setPanel('banner')   // first visit — show banner
    }
  }, [])

  function acceptAll() {
    updateConsent(FULL_GRANTED)
    setPanel('hidden')
  }

  function declineAll() {
    updateConsent(DEFAULT_DENIED)
    setPanel('hidden')
  }

  function saveCustom() {
    const state: Partial<ConsentState> = {
      ...DEFAULT_DENIED,
      ...choices,
      ad_user_data:         choices.ad_storage ?? 'denied',
      ad_personalization:   choices.ad_storage ?? 'denied',
    }
    updateConsent(state)
    setPanel('hidden')
  }

  function toggle(id: keyof ConsentState) {
    setChoices(prev => ({
      ...prev,
      [id]: prev[id] === 'granted' ? 'denied' : 'granted',
    }))
  }

  if (panel === 'hidden') return null

  return (
    <>
      {/* Backdrop for customize modal */}
      {panel === 'customize' && (
        <div className="cb-backdrop" onClick={() => setPanel('banner')} aria-hidden />
      )}

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Cookie preferences"
        aria-live="polite"
        className={`cb-wrap ${panel === 'customize' ? 'cb-modal' : 'cb-banner'}`}
      >
        {panel === 'banner' && (
          <>
            <div className="cb-body">
              <p className="cb-text">
                We use cookies to improve your experience and measure performance.
                {' '}<Link href="/privacy" className="cb-link">Privacy Policy</Link>
              </p>
            </div>
            <div className="cb-actions">
              <button className="btn-gold cb-btn-primary" onClick={acceptAll}>
                Accept all
              </button>
              <button className="cb-btn-secondary" onClick={() => setPanel('customize')}>
                Customize
              </button>
              <button className="cb-btn-decline" onClick={declineAll}>
                Decline
              </button>
            </div>
          </>
        )}

        {panel === 'customize' && (
          <>
            <div className="cb-modal-head">
              <h2 className="cb-modal-title">Cookie preferences</h2>
              <button className="cb-close" onClick={() => setPanel('banner')} aria-label="Close">✕</button>
            </div>

            <div className="cb-modal-body">
              {/* Essential — always on */}
              <div className="cb-cat">
                <div className="cb-cat-info">
                  <span className="cb-cat-label">Essential</span>
                  <span className="cb-cat-desc">Required for the site to function. Cannot be disabled.</span>
                </div>
                <div className="cb-toggle cb-toggle-on cb-toggle-locked" aria-label="Always active">ON</div>
              </div>

              {CATEGORIES.map(cat => {
                const on = choices[cat.id] === 'granted'
                return (
                  <div key={cat.id} className="cb-cat">
                    <div className="cb-cat-info">
                      <span className="cb-cat-label">{cat.label}</span>
                      <span className="cb-cat-desc">{cat.desc}</span>
                    </div>
                    <button
                      role="switch"
                      aria-checked={on}
                      className={`cb-toggle ${on ? 'cb-toggle-on' : ''}`}
                      onClick={() => toggle(cat.id)}
                    >
                      {on ? 'ON' : 'OFF'}
                    </button>
                  </div>
                )
              })}
            </div>

            <div className="cb-modal-foot">
              <button className="btn-gold cb-btn-primary" onClick={saveCustom}>
                Save preferences
              </button>
              <button className="cb-btn-secondary" onClick={acceptAll}>
                Accept all
              </button>
              <button className="cb-btn-decline" onClick={declineAll}>
                Decline all
              </button>
            </div>
          </>
        )}
      </div>

      <style>{`
        .cb-backdrop {
          position: fixed; inset: 0;
          background: rgba(0,0,0,.5);
          z-index: 9980;
          backdrop-filter: blur(4px);
        }

        /* ── Banner ──────────────────────── */
        .cb-banner {
          position: fixed;
          bottom: 24px; left: 16px; right: 16px;
          max-width: 720px;
          margin: 0 auto;
          z-index: 9990;
          background: rgba(9,11,15,0.97);
          border: 1px solid var(--border2);
          border-radius: 16px;
          backdrop-filter: blur(24px);
          box-shadow: 0 24px 80px rgba(0,0,0,.7);
          padding: 20px 24px;
          display: flex;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
          animation: cbSlide .4s cubic-bezier(.16,1,.3,1);
        }
        .cb-body { flex: 1; min-width: 200px; }
        .cb-text { font-size: 13px; color: var(--muted); line-height: 1.65; margin: 0; }
        .cb-link { color: var(--gold2); text-decoration: none; }
        .cb-actions { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }

        /* ── Modal ───────────────────────── */
        .cb-modal {
          position: fixed;
          top: 50%; left: 50%;
          transform: translate(-50%,-50%);
          width: min(560px, calc(100vw - 32px));
          max-height: calc(100vh - 64px);
          overflow-y: auto;
          z-index: 9990;
          background: rgba(9,11,15,0.99);
          border: 1px solid var(--border2);
          border-radius: 20px;
          backdrop-filter: blur(32px);
          box-shadow: 0 40px 120px rgba(0,0,0,.8);
          animation: cbFade .25s ease;
        }
        .cb-modal-head {
          display: flex; align-items: center; justify-content: space-between;
          padding: 24px 28px 0;
        }
        .cb-modal-title { font-family: var(--H); font-size: 18px; font-weight: 800; margin: 0; }
        .cb-close {
          background: none; border: none; cursor: pointer;
          font-size: 14px; color: var(--muted); padding: 8px;
          border-radius: 6px; transition: color .2s;
        }
        .cb-close:hover { color: var(--fg); }
        .cb-modal-body { padding: 20px 28px; display: flex; flex-direction: column; gap: 16px; }
        .cb-modal-foot {
          display: flex; gap: 10px; flex-wrap: wrap; align-items: center;
          padding: 20px 28px;
          border-top: 1px solid var(--border);
        }

        /* ── Categories ──────────────────── */
        .cb-cat {
          display: flex; align-items: flex-start;
          justify-content: space-between; gap: 20px;
          padding: 16px 0;
          border-bottom: 1px solid var(--border);
        }
        .cb-cat:last-child { border-bottom: none; }
        .cb-cat-info { display: flex; flex-direction: column; gap: 4px; }
        .cb-cat-label { font-family: var(--H); font-size: 13px; font-weight: 700; color: var(--fg); }
        .cb-cat-desc  { font-size: 12px; color: var(--muted); line-height: 1.5; max-width: 360px; }

        /* ── Toggle ──────────────────────── */
        .cb-toggle {
          min-width: 48px;
          padding: 6px 10px;
          border-radius: 100px;
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          font-weight: 700;
          border: 1px solid var(--border);
          background: none;
          color: var(--muted);
          cursor: pointer;
          flex-shrink: 0;
          transition: background .2s, border-color .2s, color .2s;
        }
        .cb-toggle-on {
          background: rgba(196,150,58,.12);
          border-color: rgba(196,150,58,.35);
          color: var(--gold2);
        }
        .cb-toggle-locked { cursor: default; opacity: .6; }

        /* ── Buttons ─────────────────────── */
        .cb-btn-primary { font-size: 12px; padding: 9px 22px; }
        .cb-btn-secondary {
          background: none;
          border: 1px solid var(--border2);
          border-radius: 100px;
          padding: 9px 18px;
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .1em;
          color: var(--fg);
          cursor: pointer;
          transition: border-color .2s;
          white-space: nowrap;
        }
        .cb-btn-secondary:hover { border-color: var(--gold2); }
        .cb-btn-decline {
          background: none; border: none;
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .1em;
          color: var(--muted);
          cursor: pointer;
          padding: 9px 4px;
          transition: color .2s;
          text-decoration: underline;
          white-space: nowrap;
        }
        .cb-btn-decline:hover { color: var(--fg); }

        @keyframes cbSlide {
          from { transform: translateY(20px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
        @keyframes cbFade {
          from { opacity: 0; transform: translate(-50%,-48%); }
          to   { opacity: 1; transform: translate(-50%,-50%); }
        }

        @media (max-width: 640px) {
          .cb-banner { flex-direction: column; align-items: flex-start; bottom: 72px; }
          .cb-actions { width: 100%; }
          .cb-btn-primary { flex: 1; }
        }
      `}</style>
    </>
  )
}

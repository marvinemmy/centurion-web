'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useCurrency } from '@/components/CurrencyProvider'

interface Stats {
  clicks:            number
  signups:           number
  conversions:       number
  pendingCommission: number
  paidCommission:    number
  invitesSent:       number
}

interface Conversion {
  ref:       string
  type:      string
  amount:    number | null
  status:    string
  createdAt: string
}

interface Props {
  slug?:              string
  referralUrl:        string
  stats:              Stats
  recentConversions:  Conversion[]
}

const STATUS_COLORS: Record<string, string> = {
  pending:  'var(--muted)',
  approved: 'var(--gold2)',
  paid:     '#4ade80',
  refunded: '#f87171',
}

function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
}

export default function AffiliateDashboard({ slug, referralUrl, stats, recentConversions }: Props) {
  const { format } = useCurrency()
  const [copied,     setCopied]     = useState(false)
  const [editMode,   setEditMode]   = useState(false)
  const [slugInput,  setSlugInput]  = useState(slug ?? '')
  const [slugError,  setSlugError]  = useState('')
  const [slugSaving, setSlugSaving] = useState(false)

  async function copyLink() {
    await navigator.clipboard.writeText(referralUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function saveSlug() {
    setSlugError('')
    setSlugSaving(true)
    try {
      const res  = await fetch('/api/referral/code', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ slug: slugInput }),
      })
      const data = await res.json() as { error?: string; url?: string }
      if (!res.ok) { setSlugError(data.error ?? 'Update failed'); return }
      setEditMode(false)
      window.location.reload()
    } finally {
      setSlugSaving(false)
    }
  }

  const qrUrl = referralUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(referralUrl)}&size=180x180&bgcolor=050609&color=C4963A&qzone=2&format=png`
    : null

  return (
    <>
      <div className="aff-head">
        <div>
          <h1 className="db-page-title">Affiliate Programme</h1>
          <p className="db-page-sub">Earn 40% commission on every referral purchase.</p>
        </div>
        <Link href="/affiliate/invite" className="btn-gold" style={{ fontSize: 13, padding: '11px 24px' }}>
          Invite contacts →
        </Link>
      </div>

      {/* Stats */}
      <div className="aff-stats">
        {[
          { label: 'Link clicks',    value: stats.clicks,                         sub: 'Total visits to your link' },
          { label: 'Sign-ups',       value: stats.signups,                        sub: 'Free accounts via your link' },
          { label: 'Conversions',    value: stats.conversions,                    sub: 'Paid purchases' },
          { label: 'Pending payout', value: format(stats.pendingCommission), sub: 'Awaiting clearance' },
          { label: 'Total paid',     value: format(stats.paidCommission),    sub: 'Transferred to you' },
          { label: 'Invites sent',   value: stats.invitesSent,                    sub: 'Via the invite module' },
        ].map((s, i) => (
          <div key={i} className="aff-stat-card glass-card">
            <div className="aff-stat-val">{s.value}</div>
            <div className="aff-stat-label">{s.label}</div>
            <div className="aff-stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="aff-two-col">
        {/* Referral link card */}
        <div className="aff-link-card glass-card">
          <div className="aff-link-header">
            <span className="cat-num">YOUR REFERRAL LINK</span>
          </div>

          {qrUrl && (
            <div className="aff-qr">
              <Image src={qrUrl} alt="QR code" width={180} height={180} unoptimized />
            </div>
          )}

          <div className="aff-link-url">{referralUrl || 'Generating…'}</div>

          {!editMode ? (
            <div className="aff-link-actions">
              <button className="btn-gold" style={{ fontSize: 13, padding: '10px 22px' }} onClick={copyLink}>
                {copied ? 'Copied ✓' : 'Copy link'}
              </button>
              <button className="aff-edit-btn" onClick={() => setEditMode(true)}>
                Customise slug
              </button>
            </div>
          ) : (
            <div className="aff-slug-edit">
              <div className="aff-slug-row">
                <span className="aff-slug-prefix">/r/</span>
                <input
                  className="aff-slug-input"
                  value={slugInput}
                  onChange={e => setSlugInput(e.target.value)}
                  placeholder="your-slug"
                  maxLength={40}
                  autoFocus
                />
              </div>
              {slugError && <p className="aff-slug-error">{slugError}</p>}
              <div className="aff-link-actions" style={{ marginTop: 12 }}>
                <button className="btn-gold" style={{ fontSize: 13, padding: '10px 22px' }} onClick={saveSlug} disabled={slugSaving}>
                  {slugSaving ? 'Saving…' : 'Save'}
                </button>
                <button className="aff-edit-btn" onClick={() => { setEditMode(false); setSlugInput(slug ?? ''); setSlugError('') }}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="aff-link-note">
            Lowercase letters, numbers and hyphens only · 4–40 characters
          </div>
        </div>

        {/* Commission info */}
        <div className="aff-commission-card glass-card">
          <span className="cat-num" style={{ display: 'block', marginBottom: 16 }}>HOW IT WORKS</span>
          {[
            { step: '01', title: 'Share your link',     desc: 'Send your referral link or use the invite module to contact friends directly.' },
            { step: '02', title: 'They purchase',       desc: 'When someone buys any Marcus Vance plan via your link, you earn 40% commission.' },
            { step: '03', title: 'Commission clears',   desc: 'Commissions are approved after the 30-day refund window and paid monthly.' },
            { step: '04', title: 'You get paid',        desc: 'Payouts via bank transfer or PayPal — minimum $50 balance to trigger payout.' },
          ].map((s, i) => (
            <div key={i} className="aff-step">
              <span className="aff-step-num">{s.step}</span>
              <div>
                <div className="aff-step-title">{s.title}</div>
                <div className="aff-step-desc">{s.desc}</div>
              </div>
            </div>
          ))}
          <div className="aff-rate">
            <span className="aff-rate-num">40%</span>
            <span className="aff-rate-label">commission per sale</span>
          </div>
        </div>
      </div>

      {/* Recent conversions */}
      {recentConversions.length > 0 && (
        <div className="aff-section" style={{ marginTop: 40 }}>
          <div className="db-section-head" style={{ marginBottom: 16 }}>
            <h2>Recent conversions</h2>
            <span className="cat-num" style={{ fontSize: 10 }}>ANONYMISED</span>
          </div>
          <div className="aff-table glass-card">
            <div className="aff-table-head">
              <span>Ref</span>
              <span>Type</span>
              <span>Commission</span>
              <span>Status</span>
              <span>Date</span>
            </div>
            {recentConversions.map((c, i) => (
              <div key={i} className="aff-table-row">
                <span className="aff-ref">{c.ref}</span>
                <span className="aff-type">{c.type}</span>
                <span className="aff-amount">{c.amount != null ? format(c.amount) : '—'}</span>
                <span className="aff-status" style={{ color: STATUS_COLORS[c.status] ?? 'var(--muted)' }}>
                  {c.status}
                </span>
                <span className="aff-date">{shortDate(c.createdAt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .aff-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 40px; flex-wrap: wrap; }
        .aff-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 40px; }
        .aff-stat-card { padding: 24px; }
        .aff-stat-val { font-family: var(--H); font-size: clamp(24px, 2.5vw, 36px); font-weight: 900; letter-spacing: -.04em; color: var(--gold2); margin-bottom: 4px; }
        .aff-stat-label { font-family: var(--H); font-size: 13px; font-weight: 700; color: var(--fg); margin-bottom: 4px; }
        .aff-stat-sub { font-size: 11px; color: var(--muted); }

        .aff-two-col { display: grid; grid-template-columns: 320px 1fr; gap: 24px; align-items: start; }
        .aff-link-card { padding: 28px; display: flex; flex-direction: column; gap: 16px; }
        .aff-link-header { }
        .aff-qr { display: flex; justify-content: center; padding: 8px 0; }
        .aff-qr img { border-radius: 8px; border: 1px solid var(--border); }
        .aff-link-url { font-family: var(--MONO); font-size: 11px; color: var(--gold2); word-break: break-all; background: rgba(196,150,58,.06); border: 1px solid rgba(196,150,58,.15); border-radius: 6px; padding: 10px 14px; }
        .aff-link-actions { display: flex; gap: 10px; align-items: center; }
        .aff-edit-btn { background: none; border: 1px solid var(--border); border-radius: 6px; padding: 10px 18px; font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--muted); cursor: pointer; transition: color .2s, border-color .2s; }
        .aff-edit-btn:hover { color: var(--fg); border-color: var(--border2); }
        .aff-slug-row { display: flex; align-items: center; gap: 0; border: 1px solid var(--border); border-radius: 6px; overflow: hidden; }
        .aff-slug-prefix { font-family: var(--MONO); font-size: 11px; color: var(--muted); padding: 10px 12px; background: rgba(255,255,255,.03); border-right: 1px solid var(--border); white-space: nowrap; }
        .aff-slug-input { background: transparent; border: none; outline: none; font-family: var(--MONO); font-size: 11px; color: var(--fg); padding: 10px 12px; flex: 1; min-width: 0; }
        .aff-slug-error { font-size: 11px; color: #f87171; margin: 0; }
        .aff-link-note { font-size: 10px; color: var(--muted); line-height: 1.5; }

        .aff-commission-card { padding: 28px; display: flex; flex-direction: column; gap: 0; }
        .aff-step { display: grid; grid-template-columns: 32px 1fr; gap: 16px; padding: 18px 0; border-bottom: 1px solid var(--border); }
        .aff-step:last-of-type { border-bottom: none; }
        .aff-step-num { font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--gold2); padding-top: 2px; }
        .aff-step-title { font-family: var(--H); font-size: 14px; font-weight: 700; color: var(--fg); margin-bottom: 4px; }
        .aff-step-desc { font-size: 12px; color: var(--muted); line-height: 1.5; }
        .aff-rate { display: flex; align-items: baseline; gap: 10px; margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--border); }
        .aff-rate-num { font-family: var(--H); font-size: 52px; font-weight: 900; letter-spacing: -.05em; color: var(--gold2); line-height: 1; }
        .aff-rate-label { font-family: var(--H); font-size: 15px; font-weight: 700; color: var(--fg); }

        .aff-table { overflow: hidden; }
        .aff-table-head { display: grid; grid-template-columns: 1fr 100px 110px 90px 70px; gap: 16px; padding: 12px 20px; border-bottom: 1px solid var(--border); font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; }
        .aff-table-row { display: grid; grid-template-columns: 1fr 100px 110px 90px 70px; gap: 16px; padding: 14px 20px; border-bottom: 1px solid var(--border); align-items: center; transition: background .15s; }
        .aff-table-row:last-child { border-bottom: none; }
        .aff-table-row:hover { background: var(--glass); }
        .aff-ref { font-family: var(--MONO); font-size: 11px; color: var(--fg); }
        .aff-type { font-family: var(--MONO); font-size: 9px; letter-spacing: .05em; color: var(--muted); text-transform: uppercase; }
        .aff-amount { font-family: var(--H); font-size: 14px; font-weight: 700; color: var(--fg); }
        .aff-status { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; text-transform: uppercase; }
        .aff-date { font-family: var(--MONO); font-size: 10px; color: var(--muted); }

        .aff-section { }

        @media (max-width: 1100px) {
          .aff-stats { grid-template-columns: repeat(2, 1fr); }
          .aff-two-col { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .aff-stats { grid-template-columns: 1fr; }
          .aff-table-head, .aff-table-row { grid-template-columns: 1fr 90px 80px; }
          .aff-table-head span:nth-child(2),
          .aff-table-row .aff-type,
          .aff-table-head span:last-child,
          .aff-table-row .aff-date { display: none; }
        }
      `}</style>
    </>
  )
}

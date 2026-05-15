'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function AffiliateApplyForm() {
  const [form, setForm] = useState({
    name: '', email: '', website: '', audience: '', plan: '',
  })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError]   = useState('')

  function set(field: string, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')
    setError('')
    try {
      const res  = await fetch('/api/affiliate-apply', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      })
      const data = await res.json() as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) throw new Error(data.error || 'Submission failed')
      setStatus('success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="aff-form glass-card" style={{ alignItems: 'center', textAlign: 'center', padding: '60px 48px' }}>
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" style={{ marginBottom: 16 }}>
          <circle cx="24" cy="24" r="22" stroke="var(--gold2)" strokeWidth="1.5"/>
          <path d="M14 24l7 7 13-13" stroke="var(--gold2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <h3 style={{ fontFamily: 'var(--H)', fontSize: 22, fontWeight: 800, letterSpacing: '-.03em', margin: '0 0 10px' }}>
          Application received
        </h3>
        <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.7, maxWidth: 420, margin: '0 0 24px' }}>
          We review all applications within 48 hours and respond via email. If approved, you will receive
          your referral link and affiliate dashboard access immediately.
        </p>
        <Link href="/" className="btn-outline" style={{ fontSize: 13, padding: '11px 28px' }}>
          Back to home →
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="aff-form glass-card">
      <div className="aff-form-row">
        <div className="aff-field">
          <label className="cat-num">Full name</label>
          <input
            type="text" required
            className="aff-input"
            placeholder="Your full name"
            value={form.name}
            onChange={e => set('name', e.target.value)}
          />
        </div>
        <div className="aff-field">
          <label className="cat-num">Email</label>
          <input
            type="email" required
            className="aff-input"
            placeholder="your@email.com"
            value={form.email}
            onChange={e => set('email', e.target.value)}
          />
        </div>
      </div>
      <div className="aff-field">
        <label className="cat-num">Website / Social profile</label>
        <input
          type="text"
          className="aff-input"
          placeholder="https://"
          value={form.website}
          onChange={e => set('website', e.target.value)}
        />
      </div>
      <div className="aff-field">
        <label className="cat-num">Audience size & channels</label>
        <input
          type="text" required
          className="aff-input"
          placeholder="e.g. 15k newsletter, 40k YouTube"
          value={form.audience}
          onChange={e => set('audience', e.target.value)}
        />
      </div>
      <div className="aff-field">
        <label className="cat-num">How do you plan to promote?</label>
        <textarea
          required
          className="aff-input aff-textarea"
          rows={4}
          placeholder="Describe your promotion strategy..."
          value={form.plan}
          onChange={e => set('plan', e.target.value)}
        />
      </div>

      {status === 'error' && (
        <p style={{ fontSize: 13, color: '#f87171', background: 'rgba(248,113,113,.08)', border: '1px solid rgba(248,113,113,.2)', borderRadius: 8, padding: '12px 16px', margin: 0 }}>
          {error}
        </p>
      )}

      <button type="submit" className="btn-gold" style={{ width: '100%', justifyContent: 'center', fontSize: '14px', padding: '16px' }} disabled={status === 'loading'}>
        {status === 'loading' ? 'Submitting…' : 'Submit application →'}
      </button>
      <p style={{ fontSize: '11px', color: 'var(--muted)', textAlign: 'center', lineHeight: 1.6 }}>
        We review all applications within 48 hours and respond via email.
      </p>
    </form>
  )
}

'use client'

import { useState } from 'react'

export default function RegisterForm() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', phone: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent]     = useState(false)

  function set(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm(prev => ({ ...prev, [field]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName:    form.fullName.trim(),
          email:       form.email.trim(),
          password:    form.password,
          phoneNumber: form.phone.trim(),
        }),
      })

      let json: { error?: string; ok?: boolean } = {}
      try { json = await res.json() } catch { /* non-JSON body */ }

      if (!res.ok) {
        setError(json.error || 'Unable to create account. Please try again.')
        return
      }
      setSent(true)
    } catch {
      setError('Network error. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="auth-success">
        <div className="as-icon">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="13" stroke="var(--gold2)" strokeWidth="1.5"/>
            <path d="M8 14l4 4 8-8" stroke="var(--gold2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h3>Check your email</h3>
        <p>We sent a confirmation link to <strong>{form.email}</strong>. Click it to activate your account.</p>
        <style>{`
          .auth-success { text-align: center; padding: 20px 0; display: flex; flex-direction: column; align-items: center; gap: 12px; }
          .as-icon { width: 56px; height: 56px; border-radius: 50%; background: rgba(196,150,58,.08); display: flex; align-items: center; justify-content: center; }
          .auth-success h3 { font-family: var(--H); font-size: 20px; font-weight: 800; }
          .auth-success p { font-size: 14px; color: var(--muted); line-height: 1.7; }
          .auth-success strong { color: var(--fg); }
        `}</style>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <div className="af-group">
        <label>Full name</label>
        <input type="text" value={form.fullName} onChange={set('fullName')}
          placeholder="Your full name" required autoComplete="name" />
      </div>
      <div className="af-group">
        <label>Email address</label>
        <input type="email" value={form.email} onChange={set('email')}
          placeholder="you@example.com" required autoComplete="email" />
      </div>
      <div className="af-group">
        <label>Phone number <span style={{color:'var(--dim)',fontWeight:400}}>(include country code)</span></label>
        <input type="tel" value={form.phone} onChange={set('phone')}
          placeholder="+1 555 000 0000" required autoComplete="tel" />
        <span className="af-hint">One account per phone number. Used for anti-fraud verification only.</span>
      </div>
      <div className="af-group">
        <label>Password <span style={{color:'var(--dim)',fontWeight:400}}>(min. 8 characters)</span></label>
        <input type="password" value={form.password} onChange={set('password')}
          placeholder="Create a strong password" required autoComplete="new-password" />
      </div>
      {error && <p className="af-error">{error}</p>}
      <button type="submit" className="btn-gold af-submit" disabled={loading}>
        {loading ? 'Creating account…' : 'Create account →'}
      </button>
      <p className="af-legal">
        By creating an account you agree to our{' '}
        <a href="/terms">Terms of Service</a> and{' '}
        <a href="/privacy">Privacy Policy</a>.
        One account per person — duplicate accounts will be terminated.
      </p>
      <style>{`
        .auth-form { display: flex; flex-direction: column; gap: 18px; }
        .af-group { display: flex; flex-direction: column; gap: 8px; }
        .af-group label { font-family: var(--MONO); font-size: 10px; letter-spacing: .12em; color: var(--muted); text-transform: uppercase; }
        .af-group input {
          background: rgba(255,255,255,0.03);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 13px 16px;
          font-size: 14px;
          color: var(--fg);
          outline: none;
          transition: border-color .2s;
          width: 100%;
          box-sizing: border-box;
        }
        .af-group input:focus { border-color: rgba(196,150,58,.4); }
        .af-group input::placeholder { color: var(--dim); }
        .af-hint { font-size: 11px; color: var(--dim); line-height: 1.5; }
        .af-error { font-size: 13px; color: #e05252; background: rgba(224,82,82,.08); border: 1px solid rgba(224,82,82,.2); border-radius: 6px; padding: 10px 14px; }
        .af-submit { width: 100%; justify-content: center; font-size: 15px; padding: 15px; }
        .af-legal { font-size: 11px; color: var(--dim); line-height: 1.6; }
        .af-legal a { color: var(--muted); text-decoration: underline; }
      `}</style>
    </form>
  )
}

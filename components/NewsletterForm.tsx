'use client'

import { useState } from 'react'

export default function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setState('loading')
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      if (res.ok) {
        setState('success')
      } else {
        setState('error')
      }
    } catch {
      setState('error')
    }
  }

  if (state === 'success') {
    return (
      <div className="nlf-success">
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <circle cx="11" cy="11" r="10" stroke="var(--gold2)" strokeWidth="1.5"/>
          <path d="M6.5 11l3 3 6-6" stroke="var(--gold2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span>You&apos;re in. Check your inbox.</span>
        <style>{`
          .nlf-success { display:flex;align-items:center;gap:12px;font-family:var(--MONO);font-size:11px;letter-spacing:.08em;color:var(--gold2); }
        `}</style>
      </div>
    )
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="nlf-form">
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="your@email.com"
          required
          className="nlf-input"
          disabled={state === 'loading'}
        />
        <button type="submit" className="btn-gold nlf-btn" disabled={state === 'loading'}>
          {state === 'loading' ? '…' : 'Subscribe →'}
        </button>
      </form>
      {state === 'error' && <p className="nlf-err">Something went wrong. Please try again.</p>}
      <style>{`
        .nlf-form { display:flex;gap:10px;flex-wrap:wrap; }
        .nlf-input {
          flex:1;
          min-width:200px;
          background:rgba(255,255,255,0.04);
          border:1px solid var(--border);
          border-radius:100px;
          padding:13px 22px;
          font-size:14px;
          color:var(--fg);
          outline:none;
          transition:border-color .2s;
        }
        .nlf-input:focus { border-color:rgba(196,150,58,.4); }
        .nlf-input::placeholder { color:var(--dim); }
        .nlf-btn { flex-shrink:0; }
        .nlf-err { font-size:12px;color:#e05252;margin-top:8px; }
      `}</style>
    </>
  )
}

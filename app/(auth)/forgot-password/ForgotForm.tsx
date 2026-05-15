'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function ForgotForm() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || window.location.origin
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${baseUrl}/api/auth/callback?next=/reset-password`,
    })
    if (error) { setError(error.message); setLoading(false) }
    else setSent(true)
  }

  if (sent) {
    return (
      <div style={{textAlign:'center',padding:'12px 0'}}>
        <p style={{fontSize:14,color:'var(--muted)',lineHeight:1.7}}>
          Reset link sent to <strong style={{color:'var(--fg)'}}>{email}</strong>. Check your inbox.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <div className="af-group">
        <label>Email address</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com" required autoComplete="email" />
      </div>
      {error && <p className="af-error">{error}</p>}
      <button type="submit" className="btn-gold af-submit" disabled={loading}>
        {loading ? 'Sending…' : 'Send reset link →'}
      </button>
      <style>{`
        .auth-form { display: flex; flex-direction: column; gap: 20px; }
        .af-group { display: flex; flex-direction: column; gap: 8px; }
        .af-group label { font-family: var(--MONO); font-size: 10px; letter-spacing: .12em; color: var(--muted); text-transform: uppercase; }
        .af-group input { background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: 8px; padding: 13px 16px; font-size: 14px; color: var(--fg); outline: none; transition: border-color .2s; width: 100%; box-sizing: border-box; }
        .af-group input:focus { border-color: rgba(196,150,58,.4); }
        .af-group input::placeholder { color: var(--dim); }
        .af-error { font-size: 13px; color: #e05252; background: rgba(224,82,82,.08); border: 1px solid rgba(224,82,82,.2); border-radius: 6px; padding: 10px 14px; }
        .af-submit { width: 100%; justify-content: center; font-size: 15px; padding: 15px; }
      `}</style>
    </form>
  )
}

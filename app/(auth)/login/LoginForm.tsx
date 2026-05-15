'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const params = useSearchParams()
  const rawRedirect = params.get('redirect') || ''
  const redirect = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/dashboard'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      const msg = error.message.toLowerCase()
      if (msg.includes('email not confirmed')) {
        setError('Please confirm your email address before signing in.')
      } else {
        setError('Incorrect email or password.')
      }
      setLoading(false)
    } else {
      router.push(redirect)
      router.refresh()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <div className="af-group">
        <label>Email address</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)}
          placeholder="you@example.com" required autoComplete="email" />
      </div>
      <div className="af-group">
        <div className="af-label-row">
          <label>Password</label>
          <Link href="/forgot-password" className="af-forgot">Forgot password?</Link>
        </div>
        <div className="af-pw-wrap">
            <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••" required autoComplete="current-password" />
            <button type="button" className="af-pw-toggle" onClick={() => setShowPw(v => !v)} tabIndex={-1}>
              {showPw ? '🙈' : '👁'}
            </button>
          </div>
      </div>
      {error && <p className="af-error">{error}</p>}
      <button type="submit" className="btn-gold af-submit" disabled={loading}>
        {loading ? 'Signing in…' : 'Sign in →'}
      </button>
      <style>{`
        .auth-form { display: flex; flex-direction: column; gap: 20px; }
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
        .af-label-row { display: flex; justify-content: space-between; align-items: center; }
        .af-forgot { font-family: var(--MONO); font-size: 10px; letter-spacing: .08em; color: var(--muted); text-decoration: none; transition: color .2s; }
        .af-forgot:hover { color: var(--gold2); }
        .af-pw-wrap { position: relative; }
        .af-pw-wrap input { padding-right: 44px; }
        .af-pw-toggle { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; font-size: 14px; color: var(--muted); padding: 4px; line-height: 1; }
        .af-error { font-size: 13px; color: #e05252; background: rgba(224,82,82,.08); border: 1px solid rgba(224,82,82,.2); border-radius: 6px; padding: 10px 14px; }
        .af-submit { width: 100%; justify-content: center; font-size: 15px; padding: 15px; }
      `}</style>
    </form>
  )
}

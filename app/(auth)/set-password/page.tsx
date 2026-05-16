'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function SetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password !== confirm) { setError('Passwords do not match.'); return }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return }

    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error: updateError } = await supabase.auth.updateUser({ password })

    if (updateError) {
      setError(updateError.message)
      setLoading(false)
      return
    }

    router.push('/dashboard/courses')
  }

  return (
    <div className="auth-card glass-card">
      <div className="auth-head">
        <span className="eyebrow">WELCOME</span>
        <h1 className="auth-title">Set your password.</h1>
        <p className="auth-sub">Choose a password to secure your Marcus Vance account.</p>
      </div>

      <form onSubmit={handleSubmit} className="sp-form">
        {error && <div className="sp-error">{error}</div>}
        <div className="sp-field">
          <label className="sp-label">Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            required
            minLength={8}
            className="sp-input"
            autoFocus
          />
        </div>
        <div className="sp-field">
          <label className="sp-label">Confirm password</label>
          <input
            type="password"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            placeholder="Repeat your password"
            required
            className="sp-input"
          />
        </div>
        <button type="submit" disabled={loading} className="sp-btn">
          {loading ? 'Saving…' : 'Access my courses →'}
        </button>
      </form>

      <style>{`
        .auth-card { padding: 40px; display: flex; flex-direction: column; gap: 28px; }
        .auth-head { display: flex; flex-direction: column; gap: 8px; }
        .auth-title { font-family: var(--H); font-size: clamp(28px,5vw,38px); font-weight: 900; letter-spacing: -.04em; margin: 0; }
        .auth-sub { font-size: 14px; color: var(--muted); margin: 0; }
        .sp-form { display: flex; flex-direction: column; gap: 16px; }
        .sp-field { display: flex; flex-direction: column; gap: 6px; }
        .sp-label { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; }
        .sp-input {
          background: var(--glass); border: 1px solid var(--border);
          border-radius: 8px; padding: 12px 16px; font-size: 14px;
          color: var(--fg); outline: none; transition: border-color .2s;
          font-family: inherit;
        }
        .sp-input:focus { border-color: rgba(196,150,58,.4); }
        .sp-btn {
          background: linear-gradient(135deg,#C4963A,#E8B84B); color: #000;
          border: none; border-radius: 10px; padding: 14px;
          font-family: var(--H); font-size: 14px; font-weight: 800;
          cursor: pointer; transition: opacity .2s; margin-top: 4px;
        }
        .sp-btn:hover { opacity: .9; }
        .sp-btn:disabled { opacity: .6; cursor: not-allowed; }
        .sp-error { font-size: 13px; color: #f87171; background: rgba(248,113,113,.08); border: 1px solid rgba(248,113,113,.2); border-radius: 8px; padding: 10px 14px; }
      `}</style>
    </div>
  )
}

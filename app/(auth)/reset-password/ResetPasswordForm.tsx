'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function ResetPasswordForm() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return }
    if (password !== confirm) { setError('Passwords do not match.'); return }
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setError('Unable to update your password. The link may have expired — request a new one.')
      setLoading(false)
    } else {
      setDone(true)
      setTimeout(() => router.push('/dashboard'), 2000)
    }
  }

  if (done) {
    return (
      <div style={{ textAlign: 'center', padding: '12px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(196,150,58,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="11" stroke="var(--gold2)" strokeWidth="1.5"/>
            <path d="M7 12l3.5 3.5L17 9" stroke="var(--gold2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.7 }}>
          Password updated. Redirecting to your dashboard…
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <div className="af-group">
        <label>New password</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Min. 8 characters"
          required
          autoComplete="new-password"
        />
      </div>
      <div className="af-group">
        <label>Confirm new password</label>
        <input
          type="password"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          placeholder="Same password again"
          required
          autoComplete="new-password"
        />
      </div>
      {error && <p className="af-error">{error}</p>}
      <button type="submit" className="btn-gold af-submit" disabled={loading}>
        {loading ? 'Updating…' : 'Set new password →'}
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

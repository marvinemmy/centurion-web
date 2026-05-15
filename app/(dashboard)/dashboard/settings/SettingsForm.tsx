'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface Props {
  profile: { fullName: string; email: string; avatarUrl?: string; userId: string }
}

export default function SettingsForm({ profile }: Props) {
  const [fullName, setFullName]   = useState(profile.fullName)
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '')
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading]     = useState(false)
  const [saved, setSaved]         = useState(false)
  const [error, setError]         = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const router  = useRouter()

  const [newPassword, setNewPassword]     = useState('')
  const [confirmPw, setConfirmPw]         = useState('')
  const [pwLoading, setPwLoading]         = useState(false)
  const [pwError, setPwError]             = useState('')
  const [pwSaved, setPwSaved]             = useState(false)

  const initial = (fullName?.[0] || profile.email?.[0] || 'U').toUpperCase()

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { setError('Image must be under 2 MB'); return }

    setUploading(true)
    setError('')
    const supabase = createClient()
    const ext  = file.name.split('.').pop()
    const path = `${profile.userId}/avatar.${ext}`

    const { error: upErr } = await supabase.storage.from('avatars').upload(path, file, { upsert: true })
    if (upErr) { setError('Upload failed — try again'); setUploading(false); return }

    const { data } = supabase.storage.from('avatars').getPublicUrl(path)
    const url = `${data.publicUrl}?t=${Date.now()}`
    setAvatarUrl(url)

    await supabase.from('profiles').update({ avatar_url: url }).eq('id', profile.userId)
    setUploading(false)
    router.refresh()
  }

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault()
    setPwError('')
    if (newPassword.length < 8) { setPwError('Password must be at least 8 characters.'); return }
    if (newPassword !== confirmPw) { setPwError('Passwords do not match.'); return }
    setPwLoading(true)
    const supabase = createClient()
    const { error: err } = await supabase.auth.updateUser({ password: newPassword })
    setPwLoading(false)
    if (err) { setPwError(err.message); return }
    setPwSaved(true)
    setNewPassword('')
    setConfirmPw('')
    setTimeout(() => setPwSaved(false), 3000)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error: err } = await supabase.from('profiles').update({ full_name: fullName }).eq('id', profile.userId)
    if (err) setError('Save failed — try again')
    setLoading(false)
    setSaved(true)
    router.refresh()
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <form onSubmit={handleSave} className="settings-form">
      {/* Avatar */}
      <div className="sf-avatar-row">
        <button type="button" className="sf-avatar-btn" onClick={() => fileRef.current?.click()} disabled={uploading}>
          {avatarUrl
            ? <Image src={avatarUrl} alt="Avatar" width={72} height={72} className="sf-avatar-img" />
            : <span className="sf-avatar-init">{initial}</span>
          }
          <div className="sf-avatar-overlay">{uploading ? '…' : '+'}</div>
        </button>
        <div className="sf-avatar-info">
          <span className="sf-avatar-hint">Click to upload photo</span>
          <span className="sf-avatar-sub">JPG, PNG or WebP · max 2 MB</span>
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={handleAvatarChange} />
      </div>

      {/* Name */}
      <div className="sf-group">
        <label>Full name</label>
        <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your name" />
      </div>

      {/* Email (read-only) */}
      <div className="sf-group">
        <label>Email address</label>
        <input type="email" value={profile.email} disabled style={{ opacity: .5, cursor: 'not-allowed' }} />
      </div>

      {error && <p className="sf-error">{error}</p>}

      <button type="submit" className={saved ? 'btn-outline sf-btn' : 'btn-gold sf-btn'} disabled={loading || uploading}>
        {loading ? 'Saving…' : saved ? 'Saved ✓' : 'Save changes'}
      </button>

      {/* ── Change password ─────────────── */}
      <div className="sf-divider" />
      <form onSubmit={handlePasswordChange} className="sf-pw-section">
        <p className="sf-section-label">CHANGE PASSWORD</p>
        <div className="sf-group">
          <label>New password</label>
          <input
            type="password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            placeholder="Min. 8 characters"
            autoComplete="new-password"
          />
        </div>
        <div className="sf-group">
          <label>Confirm new password</label>
          <input
            type="password"
            value={confirmPw}
            onChange={e => setConfirmPw(e.target.value)}
            placeholder="Same password again"
            autoComplete="new-password"
          />
        </div>
        {pwError && <p className="sf-error">{pwError}</p>}
        <button
          type="submit"
          className={pwSaved ? 'btn-outline sf-btn' : 'btn-gold sf-btn'}
          disabled={pwLoading || !newPassword}
        >
          {pwLoading ? 'Updating…' : pwSaved ? 'Password updated ✓' : 'Update password'}
        </button>
      </form>

      <style>{`
        .settings-form { display: flex; flex-direction: column; gap: 16px; }

        .sf-avatar-row { display: flex; align-items: center; gap: 16px; margin-bottom: 4px; }
        .sf-avatar-btn {
          position: relative;
          width: 72px; height: 72px;
          border-radius: 50%;
          background: linear-gradient(135deg,rgba(196,150,58,.3),rgba(232,184,75,.1));
          border: 1px solid rgba(196,150,58,.25);
          cursor: pointer;
          flex-shrink: 0;
          overflow: hidden;
          display: flex; align-items: center; justify-content: center;
          padding: 0;
        }
        .sf-avatar-img { object-fit: cover; border-radius: 50%; }
        .sf-avatar-init { font-family: var(--H); font-weight: 700; font-size: 26px; color: var(--gold2); }
        .sf-avatar-overlay {
          position: absolute; inset: 0;
          background: rgba(0,0,0,0.5);
          display: flex; align-items: center; justify-content: center;
          font-size: 22px; color: #fff; font-weight: 300;
          opacity: 0; transition: opacity .2s;
          border-radius: 50%;
        }
        .sf-avatar-btn:hover .sf-avatar-overlay { opacity: 1; }
        .sf-avatar-info { display: flex; flex-direction: column; gap: 4px; }
        .sf-avatar-hint { font-size: 13px; color: var(--fg); font-weight: 600; }
        .sf-avatar-sub  { font-family: var(--MONO); font-size: 10px; letter-spacing: .08em; color: var(--muted); }

        .sf-group { display: flex; flex-direction: column; gap: 7px; }
        .sf-group label { font-family: var(--MONO); font-size: 10px; letter-spacing: .12em; color: var(--muted); text-transform: uppercase; }
        .sf-group input { background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: 8px; padding: 11px 14px; font-size: 14px; color: var(--fg); outline: none; transition: border-color .2s; width: 100%; box-sizing: border-box; }
        .sf-group input:focus { border-color: rgba(196,150,58,.4); }
        .sf-btn { font-size: 13px; padding: 11px 24px; }
        .sf-error { font-size: 12px; color: #e57373; margin: 0; }
        .sf-divider { height: 1px; background: var(--border); margin: 8px 0; }
        .sf-pw-section { display: flex; flex-direction: column; gap: 16px; }
        .sf-section-label { font-family: var(--MONO); font-size: 9px; letter-spacing: .14em; color: var(--muted); text-transform: uppercase; margin: 0; }
      `}</style>
    </form>
  )
}

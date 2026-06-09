'use client'

import type { Metadata } from 'next'
import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function SettingsPage() {
  const supabase = createClient()
  const [loading, setLoading]   = useState(true)
  const [saving,  setSaving]    = useState(false)
  const [msg,     setMsg]       = useState<{ ok: boolean; text: string } | null>(null)
  const [form, setForm] = useState({
    full_name: '', email: '', phone: '', city: '',
    country: '', language: 'en', avatar_url: '',
  })
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setForm({
        full_name:  p?.full_name  ?? '',
        email:      user.email    ?? '',
        phone:      p?.phone      ?? '',
        city:       p?.city       ?? '',
        country:    p?.country    ?? '',
        language:   p?.language   ?? 'en',
        avatar_url: p?.avatar_url ?? '',
      })
      setLoading(false)
    }
    load()
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMsg(null)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { error } = await supabase.from('profiles').upsert({
      id:        user.id,
      full_name: form.full_name,
      phone:     form.phone,
      city:      form.city,
      country:   form.country,
      language:  form.language,
      avatar_url: form.avatar_url,
      updated_at: new Date().toISOString(),
    })
    setSaving(false)
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: 'Profile saved.' })
  }

  async function handlePwChange(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const pw  = fd.get('new_password') as string
    const pw2 = fd.get('confirm_password') as string
    if (pw !== pw2) { setMsg({ ok: false, text: 'Passwords do not match.' }); return }
    if (pw.length < 8) { setMsg({ ok: false, text: 'Password must be at least 8 characters.' }); return }
    const { error } = await supabase.auth.updateUser({ password: pw })
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: 'Password updated.' })
    e.currentTarget.reset()
  }

  const field = (label: string, key: keyof typeof form, type = 'text') => (
    <div className="sett-field">
      <label className="sett-label">{label}</label>
      <input
        className="sett-input"
        type={type}
        value={form[key]}
        disabled={key === 'email'}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
      />
    </div>
  )

  if (loading) return <div className="db-page"><p className="sett-loading">Loading…</p></div>

  return (
    <div className="db-page">
      <div className="db-page-header">
        <div>
          <h1 className="db-page-title">Settings</h1>
          <p className="db-page-sub">Manage your profile and security</p>
        </div>
      </div>

      {msg && (
        <div className={`sett-msg ${msg.ok ? 'ok' : 'err'}`}>{msg.text}</div>
      )}

      <div className="sett-grid">
        <section className="glass-card sett-card">
          <h2 className="sett-card-title">Profile</h2>
          <form onSubmit={handleSave} className="sett-form">
            {field('Full name', 'full_name')}
            {field('Email (read-only)', 'email', 'email')}
            {field('Phone', 'phone', 'tel')}
            {field('City', 'city')}
            {field('Country', 'country')}
            <div className="sett-field">
              <label className="sett-label">Language</label>
              <select
                className="sett-input"
                value={form.language}
                onChange={e => setForm(f => ({ ...f, language: e.target.value }))}
              >
                <option value="en">English</option>
                <option value="fr">Français</option>
                <option value="es">Español</option>
                <option value="de">Deutsch</option>
                <option value="pt">Português</option>
              </select>
            </div>
            <button type="submit" className="sett-btn" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        </section>

        <section className="glass-card sett-card">
          <h2 className="sett-card-title">Change password</h2>
          <form onSubmit={handlePwChange} className="sett-form">
            <div className="sett-field">
              <label className="sett-label">New password</label>
              <input name="new_password" className="sett-input" type="password" required minLength={8} />
            </div>
            <div className="sett-field">
              <label className="sett-label">Confirm password</label>
              <input name="confirm_password" className="sett-input" type="password" required minLength={8} />
            </div>
            <button type="submit" className="sett-btn">Update password</button>
          </form>
        </section>
      </div>

      <style>{`
        .db-page { padding: 40px 48px; max-width: 900px; }
        .db-page-header { margin-bottom: 36px; }
        .db-page-title {
          font-family: var(--H); font-size: clamp(24px, 3vw, 36px);
          font-weight: 900; letter-spacing: -.04em; margin-bottom: 4px;
        }
        .db-page-sub { font-size: 13px; color: var(--muted); }
        .sett-loading { color: var(--muted); font-size: 14px; }
        .sett-msg {
          padding: 12px 16px; border-radius: 8px; margin-bottom: 24px;
          font-size: 13px; font-family: var(--MONO); letter-spacing: .04em;
        }
        .sett-msg.ok { background: rgba(74,222,128,.08); border: 1px solid rgba(74,222,128,.2); color: #4ade80; }
        .sett-msg.err { background: rgba(248,113,113,.08); border: 1px solid rgba(248,113,113,.2); color: #f87171; }
        .sett-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .sett-card { padding: 28px; }
        .sett-card-title {
          font-family: var(--H); font-size: 16px; font-weight: 800;
          letter-spacing: -.02em; margin-bottom: 20px;
        }
        .sett-form { display: flex; flex-direction: column; gap: 16px; }
        .sett-field { display: flex; flex-direction: column; gap: 6px; }
        .sett-label { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; }
        .sett-input {
          background: var(--bg); border: 1px solid var(--border); border-radius: 8px;
          padding: 10px 14px; color: var(--fg); font-size: 13px; outline: none;
          transition: border-color .2s; width: 100%; box-sizing: border-box;
        }
        .sett-input:focus { border-color: var(--gold2); }
        .sett-input:disabled { color: var(--muted); cursor: not-allowed; }
        .sett-btn {
          background: var(--gold2); color: #000; border: none;
          padding: 11px 20px; border-radius: 8px; font-family: var(--MONO);
          font-size: 10px; letter-spacing: .1em; font-weight: 700; cursor: pointer;
          transition: opacity .2s; align-self: flex-start;
        }
        .sett-btn:hover:not(:disabled) { opacity: .85; }
        .sett-btn:disabled { opacity: .5; cursor: not-allowed; }
        @media (max-width: 900px) { .db-page { padding: 24px 20px; } .sett-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  )
}

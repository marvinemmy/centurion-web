'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

type Category = 'course_access' | 'billing' | 'refund' | 'technical' | 'partnership' | 'other'

const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'technical',    label: 'Technical issue' },
  { value: 'billing',      label: 'Billing / subscription' },
  { value: 'refund',       label: 'Refund request' },
  { value: 'course_access', label: 'Course content question' },
  { value: 'partnership',  label: 'Partnership / affiliate' },
  { value: 'other',        label: 'Other' },
]

export default function TicketsPage() {
  const supabase = createClient()
  const [sent,    setSent]    = useState(false)
  const [sending, setSending] = useState(false)
  const [error,   setError]   = useState('')
  const [userName,  setUserName]  = useState('')
  const [userEmail, setUserEmail] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return
      setUserEmail(user.email ?? '')
      supabase.from('profiles').select('full_name').eq('id', user.id).single().then(({ data }) => {
        setUserName(data?.full_name ?? user.email?.split('@')[0] ?? '')
      })
    })
  }, [])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSending(true)
    setError('')
    const fd = new FormData(e.currentTarget)
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:     fd.get('name') || userName,
          email:    fd.get('email') || userEmail,
          subject:  fd.get('subject'),
          category: fd.get('category'),
          message:  fd.get('message'),
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Server error')
      setSent(true)
    } catch (err: unknown) {
      setError((err as Error).message || 'Failed to send ticket. Please email support@marcusvance.com directly.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="db-page">
      <div className="db-page-header">
        <div>
          <h1 className="db-page-title">Support</h1>
          <p className="db-page-sub">Get help from the Marcus Vance team</p>
        </div>
      </div>

      <div className="tick-grid">
        <section className="glass-card tick-card">
          {sent ? (
            <div className="tick-success">
              <span style={{ fontSize: 32 }}>◎</span>
              <h2>Ticket submitted</h2>
              <p>We'll review your message and respond within 24–48 hours. You may also receive an automated reply shortly.</p>
              <button className="tick-btn" onClick={() => setSent(false)}>Send another message</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="tick-form">
              <h2 className="tick-form-title">Open a ticket</h2>

              <div className="tick-row">
                <div className="tick-field">
                  <label className="tick-label">Your name</label>
                  <input name="name" className="tick-input" defaultValue={userName} required minLength={2} />
                </div>
                <div className="tick-field">
                  <label className="tick-label">Email</label>
                  <input name="email" className="tick-input" type="email" defaultValue={userEmail} required />
                </div>
              </div>

              <div className="tick-row">
                <div className="tick-field">
                  <label className="tick-label">Category</label>
                  <select name="category" className="tick-input" required>
                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
                <div className="tick-field">
                  <label className="tick-label">Subject</label>
                  <input name="subject" className="tick-input" required minLength={4} maxLength={200} placeholder="Brief summary of your issue" />
                </div>
              </div>

              <div className="tick-field">
                <label className="tick-label">Message</label>
                <textarea
                  name="message"
                  className="tick-input tick-textarea"
                  rows={6}
                  required
                  minLength={10}
                  maxLength={4000}
                  placeholder="Describe your issue in detail…"
                />
              </div>

              {error && <p className="tick-error">{error}</p>}

              <button type="submit" className="tick-btn" disabled={sending}>
                {sending ? 'Submitting…' : 'Submit ticket'}
              </button>
            </form>
          )}
        </section>

        <section className="tick-sidebar">
          <div className="glass-card tick-info">
            <div className="tick-info-icon">◉</div>
            <h3 className="tick-info-title">Response time</h3>
            <p className="tick-info-text">We typically respond within 24–48 business hours. You'll receive an automated reply first.</p>
          </div>
          <div className="glass-card tick-info">
            <div className="tick-info-icon">✉</div>
            <h3 className="tick-info-title">Direct email</h3>
            <p className="tick-info-text">
              You can also email us at{' '}
              <a href="mailto:support@marcusvance.com" className="tick-link">support@marcusvance.com</a>
            </p>
          </div>
          <div className="glass-card tick-info">
            <div className="tick-info-icon">⊙</div>
            <h3 className="tick-info-title">Refund policy</h3>
            <p className="tick-info-text">
              We offer a 30-day refund on monthly subscriptions. See our{' '}
              <a href="/terms" className="tick-link">Terms of Service</a> for details.
            </p>
          </div>
        </section>
      </div>

      <style>{`
        .db-page { padding: 40px 48px; max-width: 1100px; }
        .db-page-header { margin-bottom: 36px; }
        .db-page-title {
          font-family: var(--H); font-size: clamp(24px, 3vw, 36px);
          font-weight: 900; letter-spacing: -.04em; margin-bottom: 4px;
        }
        .db-page-sub { font-size: 13px; color: var(--muted); }
        .tick-grid { display: grid; grid-template-columns: 1fr 300px; gap: 24px; align-items: start; }
        .tick-card { padding: 28px; }
        .tick-form { display: flex; flex-direction: column; gap: 16px; }
        .tick-form-title { font-family: var(--H); font-size: 18px; font-weight: 800; letter-spacing: -.03em; margin: 0; }
        .tick-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .tick-field { display: flex; flex-direction: column; gap: 6px; }
        .tick-label { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; }
        .tick-input {
          background: var(--bg); border: 1px solid var(--border); border-radius: 8px;
          padding: 10px 14px; color: var(--fg); font-size: 13px; outline: none;
          transition: border-color .2s; width: 100%; box-sizing: border-box;
        }
        .tick-input:focus { border-color: var(--gold2); }
        .tick-textarea { resize: vertical; font-family: inherit; line-height: 1.6; }
        .tick-btn {
          background: var(--gold2); color: #000; border: none;
          padding: 12px 24px; border-radius: 8px; font-family: var(--MONO);
          font-size: 10px; letter-spacing: .1em; font-weight: 700; cursor: pointer;
          transition: opacity .2s; align-self: flex-start;
        }
        .tick-btn:hover:not(:disabled) { opacity: .85; }
        .tick-btn:disabled { opacity: .5; cursor: not-allowed; }
        .tick-error { font-size: 12px; color: #f87171; margin: 0; }
        .tick-success {
          display: flex; flex-direction: column; align-items: center;
          gap: 16px; padding: 40px 20px; text-align: center;
        }
        .tick-success h2 { font-family: var(--H); font-size: 20px; font-weight: 800; margin: 0; }
        .tick-success p { font-size: 14px; color: var(--muted); margin: 0; line-height: 1.6; max-width: 320px; }
        .tick-sidebar { display: flex; flex-direction: column; gap: 16px; }
        .tick-info { padding: 20px; display: flex; flex-direction: column; gap: 8px; }
        .tick-info-icon { font-size: 18px; color: var(--gold2); }
        .tick-info-title { font-family: var(--H); font-size: 14px; font-weight: 700; margin: 0; letter-spacing: -.01em; }
        .tick-info-text { font-size: 12px; color: var(--muted); margin: 0; line-height: 1.6; }
        .tick-link { color: var(--gold2); text-decoration: none; }
        .tick-link:hover { text-decoration: underline; }
        @media (max-width: 900px) {
          .db-page { padding: 24px 20px; }
          .tick-grid { grid-template-columns: 1fr; }
          .tick-row { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  )
}

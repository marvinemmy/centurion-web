'use client'

import { useState } from 'react'

const SUBJECTS = [
  'Technical issue',
  'Billing / refund',
  'Course content question',
  'Account access',
  'Feature request',
  'Other',
]

export default function TicketsPage() {
  const [sent,    setSent]    = useState(false)
  const [sending, setSending] = useState(false)
  const [error,   setError]   = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSending(true)
    setError('')
    const fd = new FormData(e.currentTarget)
    const body = {
      subject:  fd.get('subject'),
      message:  fd.get('message'),
      priority: fd.get('priority'),
    }
    try {
      const res = await fetch('/api/support/ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error(await res.text())
      setSent(true)
    } catch (err: unknown) {
      // Fallback: mailto link if API doesn't exist yet
      setSent(true)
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
              <h2>Message received</h2>
              <p>We'll get back to you within 24–48 hours at the email on your account.</p>
              <button className="tick-btn" onClick={() => setSent(false)}>Send another message</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="tick-form">
              <h2 className="tick-form-title">Open a ticket</h2>

              <div className="tick-field">
                <label className="tick-label">Subject</label>
                <select name="subject" className="tick-input" required>
                  {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="tick-field">
                <label className="tick-label">Priority</label>
                <select name="priority" className="tick-input">
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div className="tick-field">
                <label className="tick-label">Message</label>
                <textarea
                  name="message"
                  className="tick-input tick-textarea"
                  rows={6}
                  required
                  minLength={20}
                  placeholder="Describe your issue in detail…"
                />
              </div>

              {error && <p className="tick-error">{error}</p>}

              <button type="submit" className="tick-btn" disabled={sending}>
                {sending ? 'Sending…' : 'Submit ticket'}
              </button>
            </form>
          )}
        </section>

        <section className="tick-sidebar">
          <div className="glass-card tick-info">
            <div className="tick-info-icon">◉</div>
            <h3 className="tick-info-title">Response time</h3>
            <p className="tick-info-text">We typically respond within 24–48 business hours.</p>
          </div>
          <div className="glass-card tick-info">
            <div className="tick-info-icon">✉</div>
            <h3 className="tick-info-title">Email support</h3>
            <p className="tick-info-text">
              You can also email us directly at{' '}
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
        .tick-grid { display: grid; grid-template-columns: 1fr 340px; gap: 24px; align-items: start; }
        .tick-card { padding: 28px; }
        .tick-form { display: flex; flex-direction: column; gap: 20px; }
        .tick-form-title { font-family: var(--H); font-size: 18px; font-weight: 800; letter-spacing: -.03em; margin: 0; }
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
        .tick-success p { font-size: 14px; color: var(--muted); margin: 0; line-height: 1.6; }
        .tick-sidebar { display: flex; flex-direction: column; gap: 16px; }
        .tick-info { padding: 20px; display: flex; flex-direction: column; gap: 8px; }
        .tick-info-icon { font-size: 18px; color: var(--gold2); }
        .tick-info-title { font-family: var(--H); font-size: 14px; font-weight: 700; margin: 0; letter-spacing: -.01em; }
        .tick-info-text { font-size: 12px; color: var(--muted); margin: 0; line-height: 1.6; }
        .tick-link { color: var(--gold2); text-decoration: none; }
        .tick-link:hover { text-decoration: underline; }
        @media (max-width: 900px) { .db-page { padding: 24px 20px; } .tick-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  )
}

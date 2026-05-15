'use client'

import { useState } from 'react'
import Link from 'next/link'

const CATEGORIES = [
  { value: 'course_access', label: 'Course access issue' },
  { value: 'billing',       label: 'Billing question' },
  { value: 'refund',        label: 'Refund request' },
  { value: 'technical',     label: 'Technical problem' },
  { value: 'partnership',   label: 'Partnership / B2B' },
  { value: 'other',         label: 'Other question' },
]

interface Props {
  prefillCategory?: string
  compact?: boolean
}

export default function SupportTicketForm({ prefillCategory, compact }: Props) {
  const [form, setForm] = useState({
    name: '', email: '', subject: '',
    category: prefillCategory || 'other',
    message: '',
  })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [ticketId, setTicketId] = useState<string>('')
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')
    setError('')
    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Submission failed')
      setTicketId(data.ticketId)
      setStatus('success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="stf-success glass-card">
        <div className="stf-success-icon">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="13" stroke="var(--gold2)" strokeWidth="1.5"/>
            <path d="M8 14l4 4 8-8" stroke="var(--gold2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h3>Ticket received</h3>
        <p>Marcus AI is analyzing your request and will respond within minutes. You can track your ticket in your dashboard.</p>
        <Link href="/dashboard/tickets" className="btn-gold" style={{ fontSize: 13, padding: '11px 24px' }}>View ticket →</Link>
        <style>{`
          .stf-success { padding: 48px 40px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 14px; }
          .stf-success-icon { width: 64px; height: 64px; border-radius: 50%; background: rgba(196,150,58,.06); display: flex; align-items: center; justify-content: center; }
          .stf-success h3 { font-family: var(--H); font-size: 22px; font-weight: 800; margin: 0; }
          .stf-success p { font-size: 14px; color: var(--muted); line-height: 1.7; max-width: 360px; margin: 0; }
        `}</style>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className={`stf-form glass-card${compact ? ' compact' : ''}`}>
      <div className="stf-grid">
        <div className="stf-group">
          <label>Full name</label>
          <input type="text" required placeholder="Your name"
            value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
        </div>
        <div className="stf-group">
          <label>Email address</label>
          <input type="email" required placeholder="you@example.com"
            value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
        </div>
      </div>
      <div className="stf-group">
        <label>Category</label>
        <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} required>
          {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </div>
      <div className="stf-group">
        <label>Subject</label>
        <input type="text" required placeholder="Brief description of your request"
          value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} />
      </div>
      <div className="stf-group">
        <label>Message</label>
        <textarea rows={5} required placeholder="Describe your question or issue in detail. The more context you provide, the faster Marcus AI can help you."
          value={form.message} onChange={e => setForm({...form, message: e.target.value})} />
      </div>
      {(status === 'error') && <p className="stf-error">{error}</p>}
      <button type="submit" className="btn-gold stf-submit" disabled={status === 'loading'}>
        {status === 'loading' ? (
          <span className="stf-loading" />
        ) : 'Submit ticket →'}
      </button>
      <p className="stf-note">Marcus AI responds within minutes. A human agent reviews all tickets.</p>

      <style>{`
        .stf-form { padding: ${compact ? '28px' : '40px'}; display: flex; flex-direction: column; gap: 18px; }
        .stf-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .stf-group { display: flex; flex-direction: column; gap: 7px; }
        .stf-group label { font-family: var(--MONO); font-size: 10px; letter-spacing: .12em; color: var(--muted); text-transform: uppercase; }
        .stf-group input, .stf-group select, .stf-group textarea {
          background: rgba(255,255,255,0.03);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 12px 14px;
          font-size: 14px;
          color: var(--fg);
          outline: none;
          transition: border-color .2s;
          width: 100%;
          box-sizing: border-box;
          font-family: inherit;
          resize: vertical;
        }
        .stf-group select { cursor: pointer; }
        .stf-group input:focus, .stf-group select:focus, .stf-group textarea:focus { border-color: rgba(196,150,58,.4); }
        .stf-group input::placeholder, .stf-group textarea::placeholder { color: var(--dim); }
        .stf-group select option { background: #0d0f14; }
        .stf-error { font-size: 13px; color: #e05252; background: rgba(224,82,82,.08); border: 1px solid rgba(224,82,82,.2); border-radius: 6px; padding: 10px 14px; }
        .stf-submit { width: 100%; justify-content: center; font-size: 15px; padding: 15px; position: relative; }
        .stf-loading { display: inline-block; width: 18px; height: 18px; border: 2px solid rgba(255,255,255,.3); border-top-color: #fff; border-radius: 50%; animation: spin .7s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .stf-note { font-size: 11px; color: var(--dim); text-align: center; }
        @media (max-width: 580px) { .stf-grid { grid-template-columns: 1fr; } }
      `}</style>
    </form>
  )
}

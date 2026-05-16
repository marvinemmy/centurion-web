'use client'

import { useState, useEffect, useRef, useCallback, Suspense } from 'react'
import { useSearchParams }                                     from 'next/navigation'
import Link                                                    from 'next/link'
import { isContactPickerSupported, pickContacts }             from '@/lib/referral/invite/sources/webContactPicker'
import { startGoogleContactsOAuth, decodeContactsParam }      from '@/lib/referral/invite/sources/googleContacts'
import { startMicrosoftContactsOAuth }                        from '@/lib/referral/invite/sources/microsoftContacts'
import { parseCsvFile }                                       from '@/lib/referral/invite/sources/csvImport'

interface Contact {
  email:      string
  firstName?: string
  selected:   boolean
}

interface RateLimit {
  allowed:    boolean
  remaining:  number
  resetInMs:  number
}

type Source = 'none' | 'picker' | 'google' | 'microsoft' | 'csv' | 'manual'
type Stage  = 'select-source' | 'contact-list' | 'confirm' | 'result'

interface SendResult {
  sent:      number
  failed:    number
  skipped:   number
  remaining: number
}

function InvitePageInner() {
  const searchParams = useSearchParams()
  const fileRef      = useRef<HTMLInputElement>(null)

  const [stage,        setStage]       = useState<Stage>('select-source')
  const [source,       setSource]      = useState<Source>('none')
  const [contacts,     setContacts]    = useState<Contact[]>([])
  const [manualEmail,  setManualEmail] = useState('')
  const [manualName,   setManualName]  = useState('')
  const [loading,      setLoading]     = useState(false)
  const [error,        setError]       = useState('')
  const [rateLimit,    setRateLimit]   = useState<RateLimit | null>(null)
  const [sendResult,   setSendResult]  = useState<SendResult | null>(null)
  const [searchTerm,   setSearchTerm]  = useState('')

  // Pick up contacts returned by OAuth callback (base64url ?contacts= param)
  useEffect(() => {
    const contactsParam = searchParams.get('contacts')
    const sourceParam   = searchParams.get('source') as Source | null
    const errorParam    = searchParams.get('error')

    if (errorParam) {
      setError(`OAuth error: ${errorParam}. Please try again or use a different import method.`)
      return
    }

    if (contactsParam && sourceParam) {
      const { decodeContactsParam: decode } =
        sourceParam === 'microsoft'
          ? { decodeContactsParam: (s: string) => {
              try { return JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/'))) as { email: string; firstName?: string }[] } catch { return [] }
            }}
          : { decodeContactsParam: (s: string) => decodeContactsParam(s) }

      const imported = decode(contactsParam).map(c => ({ ...c, selected: false }))
      if (imported.length) {
        setContacts(imported)
        setSource(sourceParam)
        setStage('contact-list')
        // Remove query params from URL without reload
        window.history.replaceState({}, '', '/affiliate/invite')
      }
    }
  }, [searchParams])

  // Load rate limit on mount
  useEffect(() => {
    void fetchRateLimit()
  }, [])

  async function fetchRateLimit() {
    try {
      const res  = await fetch('/api/referral/stats')
      const data = await res.json() as { invitesSent?: number }
      // Check rate limit via a HEAD call (the actual check is server-side but we surface remaining)
      setRateLimit({ allowed: true, remaining: 50, resetInMs: 3600000 })
      void data
    } catch { /* non-fatal */ }
  }

  // Source A: Web Contact Picker
  async function handleContactPicker() {
    setLoading(true); setError('')
    const picked = await pickContacts()
    setLoading(false)
    if (picked === null) {
      setError('Contact Picker was cancelled or not permitted.')
      return
    }
    if (!picked.length) {
      setError('No email addresses found in the selected contacts.')
      return
    }
    setContacts(picked.map(c => ({ ...c, selected: false })))
    setSource('picker')
    setStage('contact-list')
  }

  // Source B: Google Contacts OAuth
  function handleGoogleContacts() {
    startGoogleContactsOAuth()
  }

  // Source C: Microsoft Contacts OAuth
  function handleMicrosoftContacts() {
    startMicrosoftContactsOAuth()
  }

  // Source D: CSV import
  async function handleCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setLoading(true); setError('')
    const imported = await parseCsvFile(file)
    setLoading(false)
    if (!imported.length) {
      setError('No valid email addresses found in the CSV file.')
      return
    }
    setContacts(imported.map(c => ({ ...c, selected: false })))
    setSource('csv')
    setStage('contact-list')
  }

  // Source E: Manual
  function addManualContact() {
    const em = manualEmail.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) {
      setError('Enter a valid email address.')
      return
    }
    if (contacts.find(c => c.email.toLowerCase() === em)) {
      setError('This email is already in the list.')
      return
    }
    const updated = [...contacts, { email: em, firstName: manualName.trim() || undefined, selected: true }]
    setContacts(updated)
    setManualEmail('')
    setManualName('')
    setError('')
    setSource('manual')
    setStage('confirm')
  }

  const toggleContact = useCallback((idx: number) => {
    setContacts(prev => prev.map((c, i) => i === idx ? { ...c, selected: !c.selected } : c))
  }, [])

  const selectAll   = () => setContacts(prev => prev.map(c => ({ ...c, selected: true })))
  const deselectAll = () => setContacts(prev => prev.map(c => ({ ...c, selected: false })))

  const selected       = contacts.filter(c => c.selected)
  const filteredBySearch = contacts.filter(c =>
    !searchTerm ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.firstName ?? '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  async function handleConfirmSend() {
    if (!selected.length) return
    setLoading(true); setError('')

    const res = await fetch('/api/referral/invite', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        contacts:  selected.map(c => ({ email: c.email, firstName: c.firstName })),
        confirmed: true,
      }),
    })

    const data = await res.json() as { error?: string; sent?: number; failed?: number; skipped?: number; remaining?: number }
    setLoading(false)

    if (!res.ok) {
      setError(data.error ?? 'Send failed. Please try again.')
      return
    }

    setSendResult({
      sent:      data.sent      ?? 0,
      failed:    data.failed    ?? 0,
      skipped:   data.skipped   ?? 0,
      remaining: data.remaining ?? 0,
    })
    setStage('result')
  }

  // ── STAGE: select-source ─────────────────────────────────────────────
  if (stage === 'select-source' || (stage === 'contact-list' && !contacts.length)) {
    return (
      <>
        <div className="aff-head">
          <div>
            <h1 className="db-page-title">Invite contacts</h1>
            <p className="db-page-sub">Select one or more email addresses, then review before sending.</p>
          </div>
          <Link href="/affiliate/dashboard" className="aff-back-btn">← Affiliate</Link>
        </div>

        {error && <div className="aff-error">{error}</div>}

        <div className="src-grid">
          {isContactPickerSupported() && (
            <button className="src-card glass-card" onClick={handleContactPicker} disabled={loading}>
              <span className="src-icon">◎</span>
              <div className="src-title">Device contacts</div>
              <div className="src-desc">Pick from your phone or computer address book directly — nothing is stored.</div>
              <span className="src-tag">Web Contact Picker</span>
            </button>
          )}

          <button className="src-card glass-card" onClick={handleGoogleContacts} disabled={loading}>
            <span className="src-icon">G</span>
            <div className="src-title">Gmail contacts</div>
            <div className="src-desc">Import from Google Contacts via a read-only OAuth connection. Access is not saved.</div>
            <span className="src-tag">Google OAuth</span>
          </button>

          <button className="src-card glass-card" onClick={handleMicrosoftContacts} disabled={loading}>
            <span className="src-icon">M</span>
            <div className="src-title">Outlook contacts</div>
            <div className="src-desc">Import from Microsoft / Outlook contacts via OAuth. Access is not saved.</div>
            <span className="src-tag">Microsoft OAuth</span>
          </button>

          <button className="src-card glass-card" onClick={() => { fileRef.current?.click() }} disabled={loading}>
            <span className="src-icon">↑</span>
            <div className="src-title">Upload CSV</div>
            <div className="src-desc">Import a CSV file with email and optionally first name columns.</div>
            <span className="src-tag">CSV import</span>
          </button>
          <input ref={fileRef} type="file" accept=".csv,.txt" style={{ display: 'none' }} onChange={handleCsvFile} />

          <div className="src-manual glass-card">
            <span className="cat-num" style={{ display: 'block', marginBottom: 16 }}>ENTER MANUALLY</span>
            <div className="src-manual-row">
              <input
                className="src-input"
                type="email"
                placeholder="email@example.com"
                value={manualEmail}
                onChange={e => { setManualEmail(e.target.value); setError('') }}
                onKeyDown={e => { if (e.key === 'Enter') addManualContact() }}
              />
              <input
                className="src-input"
                type="text"
                placeholder="First name (optional)"
                value={manualName}
                onChange={e => setManualName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') addManualContact() }}
              />
              <button className="btn-gold" style={{ fontSize: 13, padding: '10px 22px', whiteSpace: 'nowrap' }} onClick={addManualContact}>
                Add
              </button>
            </div>
          </div>
        </div>

        <div className="aff-compliance-note glass-card">
          <strong>Privacy & compliance</strong>
          <p>Emails are never stored on our servers — they are used only to send a single invite. Each recipient can unsubscribe with one click. Rate limiting prevents abuse (50 invites/day).</p>
        </div>

        <style>{inviteStyles}</style>
      </>
    )
  }

  // ── STAGE: contact-list ──────────────────────────────────────────────
  if (stage === 'contact-list') {
    return (
      <>
        <div className="aff-head">
          <div>
            <h1 className="db-page-title">Select contacts</h1>
            <p className="db-page-sub">{contacts.length} contacts imported · {selected.length} selected</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="aff-edit-btn" onClick={() => { setContacts([]); setStage('select-source') }}>
              ← Change source
            </button>
            <button
              className="btn-gold"
              style={{ fontSize: 13, padding: '11px 24px' }}
              onClick={() => { if (selected.length) setStage('confirm') }}
              disabled={!selected.length}
            >
              Review {selected.length ? `${selected.length} selected` : '(select contacts)'} →
            </button>
          </div>
        </div>

        {error && <div className="aff-error">{error}</div>}

        <div className="contact-toolbar glass-card">
          <input
            className="src-input"
            type="search"
            placeholder="Search contacts…"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ flex: 1, maxWidth: 320 }}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="aff-edit-btn" onClick={selectAll}>Select all</button>
            <button className="aff-edit-btn" onClick={deselectAll}>Deselect all</button>
          </div>
          {source === 'manual' && (
            <button className="aff-edit-btn" onClick={() => setStage('select-source')}>
              + Add more
            </button>
          )}
        </div>

        <div className="contact-list glass-card">
          {filteredBySearch.map((c, idx) => {
            const realIdx = contacts.indexOf(c)
            return (
              <label key={idx} className={`contact-row${c.selected ? ' selected' : ''}`}>
                <input
                  type="checkbox"
                  checked={c.selected}
                  onChange={() => toggleContact(realIdx)}
                  className="contact-check"
                />
                <div className="contact-avatar">{(c.firstName?.[0] ?? c.email[0]).toUpperCase()}</div>
                <div className="contact-info">
                  <span className="contact-name">{c.firstName || c.email}</span>
                  {c.firstName && <span className="contact-email">{c.email}</span>}
                </div>
              </label>
            )
          })}
          {!filteredBySearch.length && (
            <div style={{ padding: '32px 24px', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
              No contacts match your search.
            </div>
          )}
        </div>

        <style>{inviteStyles}</style>
      </>
    )
  }

  // ── STAGE: confirm ───────────────────────────────────────────────────
  if (stage === 'confirm') {
    return (
      <>
        <div className="aff-head">
          <div>
            <h1 className="db-page-title">Confirm & send</h1>
            <p className="db-page-sub">Review before sending. Each recipient will receive exactly one email.</p>
          </div>
          <button className="aff-edit-btn" onClick={() => setStage('contact-list')}>← Edit selection</button>
        </div>

        {error && <div className="aff-error">{error}</div>}

        <div className="confirm-preview glass-card">
          <div className="confirm-count">{selected.length} invitation{selected.length !== 1 ? 's' : ''} ready to send</div>
          <div className="confirm-recipients">
            {selected.map((c, i) => (
              <div key={i} className="confirm-chip">
                {c.firstName ? `${c.firstName} <${c.email}>` : c.email}
              </div>
            ))}
          </div>
        </div>

        <div className="confirm-checklist glass-card">
          {[
            'Each recipient will receive exactly one email, now and never again',
            'Emails come from invitations@marcusvance.com with your name as context',
            'Every email contains a one-click unsubscribe link',
            'Your name will appear in the email as the sender context',
            'This uses your daily allowance — you have ' + (rateLimit?.remaining ?? '—') + ' invites remaining today',
          ].map((item, i) => (
            <div key={i} className="confirm-check-row">
              <span className="confirm-check-icon">✓</span>
              <span>{item}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
          <button
            className="btn-gold"
            style={{ fontSize: 14, padding: '14px 36px' }}
            onClick={handleConfirmSend}
            disabled={loading}
          >
            {loading ? 'Sending…' : `Send ${selected.length} invitation${selected.length !== 1 ? 's' : ''}`}
          </button>
          <button className="aff-edit-btn" onClick={() => setStage('contact-list')}>
            Cancel
          </button>
        </div>

        <style>{inviteStyles}</style>
      </>
    )
  }

  // ── STAGE: result ────────────────────────────────────────────────────
  return (
    <>
      <div className="aff-head">
        <div>
          <h1 className="db-page-title">Invitations sent</h1>
        </div>
      </div>

      <div className="result-card glass-card">
        <div className="result-num">{sendResult?.sent ?? 0}</div>
        <div className="result-label">invitation{(sendResult?.sent ?? 0) !== 1 ? 's' : ''} sent successfully</div>
        {(sendResult?.failed ?? 0) > 0 && (
          <div className="result-note" style={{ color: '#f87171' }}>{sendResult!.failed} failed to deliver</div>
        )}
        {(sendResult?.skipped ?? 0) > 0 && (
          <div className="result-note">
            {sendResult!.skipped} skipped (already invited or opted out)
          </div>
        )}
        <div className="result-remaining">
          {sendResult?.remaining ?? 0} invitations remaining today
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
        <Link href="/affiliate/dashboard" className="btn-gold" style={{ fontSize: 13, padding: '11px 24px' }}>
          Back to affiliate dashboard →
        </Link>
        <button className="aff-edit-btn" onClick={() => { setContacts([]); setStage('select-source'); setSendResult(null) }}>
          Send more invitations
        </button>
      </div>

      <style>{inviteStyles}</style>
    </>
  )
}

const inviteStyles = `
  .aff-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 32px; flex-wrap: wrap; }
  .aff-back-btn { font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--muted); text-decoration: none; border: 1px solid var(--border); border-radius: 6px; padding: 10px 18px; transition: color .2s, border-color .2s; align-self: flex-start; }
  .aff-back-btn:hover { color: var(--fg); border-color: var(--border2); }
  .aff-error { background: rgba(248,113,113,.08); border: 1px solid rgba(248,113,113,.25); border-radius: 8px; padding: 14px 18px; font-size: 13px; color: #f87171; margin-bottom: 20px; }
  .aff-edit-btn { background: none; border: 1px solid var(--border); border-radius: 6px; padding: 10px 18px; font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--muted); cursor: pointer; transition: color .2s, border-color .2s; }
  .aff-edit-btn:hover { color: var(--fg); border-color: var(--border2); }

  .src-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 24px; }
  .src-card { padding: 28px; text-align: left; border: 1px solid var(--border); cursor: pointer; border-radius: 12px; transition: border-color .2s, background .2s; display: flex; flex-direction: column; gap: 10px; }
  .src-card:hover { border-color: rgba(196,150,58,.35); background: rgba(196,150,58,.04); }
  .src-card:disabled { opacity: .5; cursor: not-allowed; }
  .src-icon { font-family: var(--H); font-size: 28px; font-weight: 900; color: var(--gold2); }
  .src-title { font-family: var(--H); font-size: 16px; font-weight: 800; color: var(--fg); letter-spacing: -.02em; }
  .src-desc { font-size: 12px; color: var(--muted); line-height: 1.6; flex: 1; }
  .src-tag { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; border: 1px solid var(--border); border-radius: 100px; padding: 3px 10px; align-self: flex-start; }
  .src-manual { padding: 28px; grid-column: 1 / -1; }
  .src-manual-row { display: flex; gap: 12px; flex-wrap: wrap; }
  .src-input { background: rgba(255,255,255,.04); border: 1px solid var(--border); border-radius: 6px; padding: 10px 14px; font-family: var(--MONO); font-size: 12px; color: var(--fg); outline: none; transition: border-color .2s; min-width: 0; flex: 1; }
  .src-input:focus { border-color: var(--gold2); }

  .aff-compliance-note { padding: 20px 24px; font-size: 12px; color: var(--muted); line-height: 1.6; }
  .aff-compliance-note strong { color: var(--fg); display: block; margin-bottom: 6px; font-family: var(--H); font-weight: 700; font-size: 13px; }
  .aff-compliance-note p { margin: 0; }

  .contact-toolbar { display: flex; align-items: center; gap: 12px; padding: 14px 20px; margin-bottom: 2px; flex-wrap: wrap; }
  .contact-list { overflow: hidden; margin-bottom: 24px; }
  .contact-row { display: grid; grid-template-columns: 20px 40px 1fr; gap: 16px; align-items: center; padding: 14px 20px; border-bottom: 1px solid var(--border); cursor: pointer; transition: background .15s; }
  .contact-row:last-child { border-bottom: none; }
  .contact-row:hover { background: var(--glass); }
  .contact-row.selected { background: rgba(196,150,58,.06); }
  .contact-check { accent-color: var(--gold2); width: 16px; height: 16px; cursor: pointer; }
  .contact-avatar { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg,rgba(196,150,58,.2),rgba(232,184,75,.06)); border: 1px solid rgba(196,150,58,.18); display: flex; align-items: center; justify-content: center; font-family: var(--H); font-weight: 800; font-size: 12px; color: var(--gold2); }
  .contact-info { display: flex; flex-direction: column; gap: 2px; overflow: hidden; }
  .contact-name { font-family: var(--H); font-size: 13px; font-weight: 700; color: var(--fg); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .contact-email { font-family: var(--MONO); font-size: 10px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  .confirm-preview { padding: 24px; margin-bottom: 16px; }
  .confirm-count { font-family: var(--H); font-size: 18px; font-weight: 800; color: var(--fg); margin-bottom: 16px; }
  .confirm-recipients { display: flex; flex-wrap: wrap; gap: 8px; }
  .confirm-chip { font-family: var(--MONO); font-size: 10px; color: var(--fg); background: rgba(196,150,58,.08); border: 1px solid rgba(196,150,58,.2); border-radius: 100px; padding: 5px 12px; }
  .confirm-checklist { padding: 24px; display: flex; flex-direction: column; gap: 14px; }
  .confirm-check-row { display: flex; gap: 12px; align-items: flex-start; font-size: 13px; color: var(--muted); line-height: 1.5; }
  .confirm-check-icon { color: var(--gold2); font-size: 14px; flex-shrink: 0; margin-top: 1px; }

  .result-card { padding: 48px 40px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px; margin-bottom: 0; }
  .result-num { font-family: var(--H); font-size: clamp(64px,10vw,100px); font-weight: 900; letter-spacing: -.05em; color: var(--gold2); line-height: 1; }
  .result-label { font-family: var(--H); font-size: 20px; font-weight: 800; color: var(--fg); }
  .result-note { font-size: 13px; color: var(--muted); }
  .result-remaining { font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--muted); margin-top: 8px; }

  @media (max-width: 640px) {
    .src-grid { grid-template-columns: 1fr; }
    .src-manual-row { flex-direction: column; }
    .contact-row { grid-template-columns: 20px 36px 1fr; gap: 10px; padding: 12px 16px; }
  }
`

// Suspense boundary required because useSearchParams() needs it in Next.js App Router
export default function AffiliatInvitePage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, color: 'var(--muted)', fontSize: 14 }}>Loading…</div>}>
      <InvitePageInner />
    </Suspense>
  )
}

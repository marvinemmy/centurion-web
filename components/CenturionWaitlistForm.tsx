'use client'
import { useState, type FormEvent, type ChangeEvent } from 'react'

interface FormData {
  firstName: string
  lastName:  string
  phone:     string
  email:     string
  website:   string
}

const EMPTY: FormData = { firstName: '', lastName: '', phone: '', email: '', website: '' }

export default function CenturionWaitlistForm() {
  const [form, setForm]     = useState<FormData>(EMPTY)
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [error, setError]   = useState('')

  function handle(e: ChangeEvent<HTMLInputElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    setStatus('sending')
    setError('')
    try {
      const res = await fetch('/api/centurion/waitlist', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      })
      if (!res.ok) {
        const j = await res.json() as { error?: string }
        throw new Error(j.error ?? 'Something went wrong')
      }
      setStatus('done')
      setForm(EMPTY)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed')
      setStatus('error')
    }
  }

  if (status === 'done') {
    return (
      <div className="cwl-success">
        <span className="cwl-check">✦</span>
        <div className="cwl-success-title">You&apos;re on the list.</div>
        <div className="cwl-success-sub">
          We&apos;ll notify you when Centurion opens to the public. No spam — one email, when it launches.
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="cwl-form">
      <div className="cwl-row">
        <div className="cwl-field">
          <label className="cwl-label">Prénom</label>
          <input
            name="firstName"
            value={form.firstName}
            onChange={handle}
            required
            placeholder="Jean"
            className="cwl-input"
            autoComplete="given-name"
          />
        </div>
        <div className="cwl-field">
          <label className="cwl-label">Nom</label>
          <input
            name="lastName"
            value={form.lastName}
            onChange={handle}
            required
            placeholder="Dupont"
            className="cwl-input"
            autoComplete="family-name"
          />
        </div>
      </div>

      <div className="cwl-field">
        <label className="cwl-label">Téléphone</label>
        <input
          name="phone"
          type="tel"
          value={form.phone}
          onChange={handle}
          required
          placeholder="+33 6 00 00 00 00"
          className="cwl-input"
          autoComplete="tel"
        />
      </div>

      <div className="cwl-field">
        <label className="cwl-label">Email</label>
        <input
          name="email"
          type="email"
          value={form.email}
          onChange={handle}
          required
          placeholder="jean@exemple.com"
          className="cwl-input"
          autoComplete="email"
        />
      </div>

      <div className="cwl-field">
        <label className="cwl-label">
          Site web&nbsp;<span className="cwl-optional">— optionnel</span>
        </label>
        <input
          name="website"
          type="url"
          value={form.website}
          onChange={handle}
          placeholder="https://monentreprise.com"
          className="cwl-input"
          autoComplete="url"
        />
      </div>

      {status === 'error' && <div className="cwl-error">{error}</div>}

      <button
        type="submit"
        disabled={status === 'sending'}
        className="cwl-submit"
      >
        {status === 'sending' ? 'Envoi en cours…' : 'Rejoindre la liste d\'attente →'}
      </button>

      <p className="cwl-disclaimer">
        Données confidentielles. Aucun spam. Une seule notification à l&apos;ouverture publique.
      </p>
    </form>
  )
}

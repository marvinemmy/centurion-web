'use client'

import { useState } from 'react'
import Link from 'next/link'

interface Rec {
  slug: string
  title: string
  category: string
  reason: string
}

export default function AISearch() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<Rec[] | null>(null)
  const [error, setError] = useState('')

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setError('')
    setResults(null)
    try {
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      })
      const data = await res.json()
      if (data.error) { setError(data.error); return }
      setResults(data.recommendations)
    } catch {
      setError('Connection error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const CAT_COLORS: Record<string, string> = {
    marketing: 'rgba(196,150,58,.12)',
    funnels:   'rgba(94,186,174,.1)',
    business:  'rgba(147,112,219,.1)',
    content:   'rgba(255,165,64,.1)',
    mindset:   'rgba(100,200,100,.1)',
  }

  return (
    <div className="ais-wrap">
      <div className="ais-head">
        <span className="ais-badge">AI</span>
        <span className="ais-label">Find your perfect course</span>
      </div>
      <form onSubmit={handleSearch} className="ais-form">
        <input
          className="ais-input"
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="e.g. I want to grow my Instagram and sell digital products…"
          maxLength={500}
        />
        <button type="submit" className="ais-btn" disabled={loading || !query.trim()}>
          {loading ? <span className="ais-spinner" /> : '→'}
        </button>
      </form>

      {error && <p className="ais-error">{error}</p>}

      {results && results.length > 0 && (
        <div className="ais-results">
          {results.map((r, i) => (
            <Link key={r.slug} href={`/courses/${r.slug}`} className="ais-card">
              <span className="ais-num">{String(i + 1).padStart(2, '0')}</span>
              <div className="ais-card-body">
                <span
                  className="ais-cat"
                  style={{ background: CAT_COLORS[r.category] || 'rgba(255,255,255,.06)' }}
                >
                  {r.category.toUpperCase()}
                </span>
                <p className="ais-title">{r.title}</p>
                <p className="ais-reason">{r.reason}</p>
              </div>
              <span className="ais-arrow">→</span>
            </Link>
          ))}
        </div>
      )}

      {results && results.length === 0 && (
        <p className="ais-empty">No courses matched your goal. Try rephrasing.</p>
      )}

      <style>{`
        .ais-wrap {
          background: rgba(255,255,255,0.02);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 24px;
        }
        .ais-head {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
        }
        .ais-badge {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .14em;
          color: var(--gold2);
          background: rgba(196,150,58,.1);
          border: 1px solid rgba(196,150,58,.25);
          padding: 3px 10px;
          border-radius: 100px;
        }
        .ais-label {
          font-family: var(--H);
          font-size: 13px;
          font-weight: 700;
          color: var(--fg);
          letter-spacing: -.01em;
        }
        .ais-form {
          display: flex;
          gap: 10px;
        }
        .ais-input {
          flex: 1;
          background: rgba(255,255,255,0.03);
          border: 1px solid var(--border);
          border-radius: 10px;
          padding: 12px 16px;
          font-size: 13px;
          color: var(--fg);
          outline: none;
          transition: border-color .2s;
        }
        .ais-input:focus { border-color: rgba(196,150,58,.4); }
        .ais-input::placeholder { color: var(--dim); }
        .ais-btn {
          background: linear-gradient(135deg, var(--gold), var(--gold2));
          color: #000;
          border: none;
          border-radius: 10px;
          width: 44px;
          font-size: 16px;
          font-weight: 800;
          cursor: pointer;
          transition: opacity .2s;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .ais-btn:disabled { opacity: .5; cursor: not-allowed; }
        .ais-spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(0,0,0,.2);
          border-top-color: #000;
          border-radius: 50%;
          animation: ais-spin .6s linear infinite;
        }
        @keyframes ais-spin { to { transform: rotate(360deg); } }
        .ais-error {
          font-size: 12px;
          color: #f87171;
          margin: 10px 0 0;
        }
        .ais-results {
          margin-top: 16px;
          display: flex;
          flex-direction: column;
          gap: 1px;
          border: 1px solid var(--border);
          border-radius: 10px;
          overflow: hidden;
        }
        .ais-card {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 20px;
          background: var(--bg1);
          text-decoration: none;
          color: inherit;
          transition: background .2s;
          border-bottom: 1px solid var(--border);
        }
        .ais-card:last-child { border-bottom: none; }
        .ais-card:hover { background: var(--glass); }
        .ais-num {
          font-family: var(--MONO);
          font-size: 20px;
          color: var(--border2);
          letter-spacing: -.04em;
          flex-shrink: 0;
          line-height: 1;
        }
        .ais-card-body { flex: 1; display: flex; flex-direction: column; gap: 4px; }
        .ais-cat {
          font-family: var(--MONO);
          font-size: 8px;
          letter-spacing: .14em;
          color: var(--muted);
          padding: 2px 8px;
          border-radius: 100px;
          display: inline-block;
          width: fit-content;
          text-transform: uppercase;
        }
        .ais-title {
          font-family: var(--H);
          font-size: 13px;
          font-weight: 700;
          letter-spacing: -.01em;
          color: var(--fg);
        }
        .ais-reason { font-size: 11px; color: var(--muted); line-height: 1.5; }
        .ais-arrow { font-size: 14px; color: var(--muted); flex-shrink: 0; transition: transform .2s, color .2s; }
        .ais-card:hover .ais-arrow { transform: translateX(4px); color: var(--gold2); }
        .ais-empty { font-size: 13px; color: var(--muted); margin-top: 14px; }
      `}</style>
    </div>
  )
}

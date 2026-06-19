'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Segment { segment: string; count: number; avg_score: number }
interface AudienceUser {
  email: string; first_name: string; last_name: string; country: string; city: string
  language: string; plan: string; contribution_score: number; xp: number
  push_token: string; platform: string
}
interface AudienceResp { segment: string; count: number; users: AudienceUser[] }

export default function AudiencesPage() {
  const [segments, setSegments] = useState<Segment[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [audience, setAudience] = useState<AudienceResp | null>(null)
  const [computing, setComputing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingAud, setLoadingAud] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/elise-admin/audiences')
      .then(r => r.json())
      .then(d => setSegments(d.segments ?? []))
      .catch(e => setError(String(e)))
      .finally(() => setLoading(false))
  }, [])

  async function selectSegment(seg: string) {
    setSelected(seg)
    setAudience(null)
    setLoadingAud(true)
    try {
      const r = await fetch(`/api/elise-admin/audiences/${seg}?limit=500`)
      setAudience(await r.json())
    } catch (e) { setError(String(e)) }
    finally { setLoadingAud(false) }
  }

  async function recompute() {
    setComputing(true)
    try {
      await fetch('/api/elise-admin/audiences/compute', { method: 'POST' })
      const r = await fetch('/api/elise-admin/audiences')
      const d = await r.json()
      setSegments(d.segments ?? [])
    } catch (e) { setError(String(e)) }
    finally { setComputing(false) }
  }

  return (
    <>
      <div className="au-head">
        <div>
          <Link href="/admin/elise" className="au-back">← Command Center</Link>
          <h1 className="au-title">Audiences</h1>
          <p className="au-sub">{segments.length} segments · {segments.reduce((a, s) => a + s.count, 0).toLocaleString()} profils total</p>
        </div>
        <button className="au-recompute" onClick={recompute} disabled={computing}>
          {computing ? 'Calcul en cours…' : '↻ Recalculer segments'}
        </button>
      </div>

      {error && <div className="au-error">{error}</div>}

      <div className="au-layout">
        <div className="au-sidebar">
          <div className="au-sidebar-title">Segments</div>
          {loading && <div className="au-loading">Chargement…</div>}
          {segments.map(s => (
            <button
              key={s.segment}
              className={`au-seg-btn${selected === s.segment ? ' active' : ''}`}
              onClick={() => selectSegment(s.segment)}
            >
              <div className="au-seg-name">{s.segment}</div>
              <div className="au-seg-meta">
                <span className="au-seg-count">{s.count.toLocaleString()}</span>
                {s.avg_score != null && <span className="au-seg-score">score {s.avg_score.toFixed(1)}</span>}
              </div>
            </button>
          ))}
        </div>

        <div className="au-main">
          {!selected && (
            <div className="au-empty">Sélectionne un segment pour voir le détail.</div>
          )}
          {loadingAud && <div className="au-loading">Chargement segment…</div>}
          {audience && (
            <>
              <div className="au-aud-head">
                <div className="au-aud-title">{audience.segment}</div>
                <div className="au-aud-count">{audience.count.toLocaleString()} profils</div>
              </div>
              <div className="au-table-wrap">
                <table className="au-table">
                  <thead>
                    <tr>
                      <th>Utilisateur</th>
                      <th>Localisation</th>
                      <th>Langue</th>
                      <th>Plan</th>
                      <th>Score</th>
                      <th>XP</th>
                      <th>Push</th>
                      <th>Plateforme</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(audience.users ?? []).map((u, i) => (
                      <tr key={i}>
                        <td>
                          <div className="au-name">{[u.first_name, u.last_name].filter(Boolean).join(' ') || '—'}</div>
                          <div className="au-email">{u.email}</div>
                        </td>
                        <td className="au-loc">{[u.city, u.country].filter(Boolean).join(', ') || '—'}</td>
                        <td className="au-meta">{u.language || '—'}</td>
                        <td><span className={`au-plan au-plan--${u.plan}`}>{(u.plan || 'free').toUpperCase()}</span></td>
                        <td className="au-num">{u.contribution_score ?? '—'}</td>
                        <td className="au-num">{u.xp ?? '—'}</td>
                        <td>
                          {u.push_token
                            ? <span className="au-push-ok">✓</span>
                            : <span className="au-push-no">—</span>}
                        </td>
                        <td className="au-meta">{u.platform || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        .au-head { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:32px; }
        .au-back { font-family:var(--MONO); font-size:10px; letter-spacing:.12em; color:var(--muted); text-decoration:none; display:block; margin-bottom:8px; }
        .au-back:hover { color:var(--gold2); }
        .au-title { font-family:var(--H); font-size:clamp(24px,3vw,36px); font-weight:900; letter-spacing:-.04em; margin:0 0 4px; }
        .au-sub { font-size:13px; color:var(--muted); }
        .au-recompute { font-family:var(--MONO); font-size:10px; letter-spacing:.08em; background:none; border:1px solid rgba(196,150,58,.35); color:var(--gold2); padding:10px 18px; border-radius:6px; cursor:pointer; transition:all .2s; }
        .au-recompute:hover:not(:disabled) { background:rgba(196,150,58,.08); }
        .au-recompute:disabled { opacity:.4; cursor:default; }
        .au-error { background:rgba(239,68,68,.08); border:1px solid rgba(239,68,68,.25); color:#f87171; padding:12px 16px; border-radius:8px; font-size:13px; margin-bottom:16px; }
        .au-layout { display:grid; grid-template-columns:260px 1fr; gap:20px; }
        .au-sidebar { display:flex; flex-direction:column; gap:4px; }
        .au-sidebar-title { font-family:var(--MONO); font-size:9px; letter-spacing:.2em; text-transform:uppercase; color:var(--muted); margin-bottom:10px; }
        .au-seg-btn { background:rgba(255,255,255,.03); border:1px solid var(--border); border-radius:8px; padding:12px 14px; cursor:pointer; text-align:left; transition:all .15s; }
        .au-seg-btn:hover { border-color:rgba(196,150,58,.2); background:rgba(196,150,58,.04); }
        .au-seg-btn.active { border-color:rgba(196,150,58,.4); background:rgba(196,150,58,.08); }
        .au-seg-name { font-family:var(--MONO); font-size:11px; color:var(--fg); margin-bottom:4px; }
        .au-seg-meta { display:flex; align-items:center; justify-content:space-between; }
        .au-seg-count { font-family:var(--MONO); font-size:12px; color:var(--gold2); }
        .au-seg-score { font-size:10px; color:var(--muted); }
        .au-loading { color:var(--muted); font-size:13px; padding:20px 0; }
        .au-empty { color:var(--muted); font-size:13px; padding:60px; text-align:center; border:1px dashed var(--border); border-radius:8px; }
        .au-aud-head { display:flex; align-items:baseline; gap:16px; margin-bottom:16px; }
        .au-aud-title { font-family:var(--H); font-size:20px; font-weight:800; }
        .au-aud-count { font-family:var(--MONO); font-size:12px; color:var(--muted); }
        .au-table-wrap { overflow-x:auto; border:1px solid var(--border); border-radius:8px; }
        .au-table { width:100%; border-collapse:collapse; font-size:12px; }
        .au-table th { font-family:var(--MONO); font-size:8px; letter-spacing:.12em; text-transform:uppercase; color:var(--muted); padding:10px 14px; text-align:left; border-bottom:1px solid var(--border); background:rgba(255,255,255,.02); white-space:nowrap; }
        .au-table td { padding:10px 14px; border-bottom:1px solid rgba(255,255,255,.04); vertical-align:top; }
        .au-table tr:last-child td { border-bottom:none; }
        .au-table tr:hover td { background:rgba(255,255,255,.02); }
        .au-name { font-size:12px; color:var(--fg); font-weight:500; }
        .au-email { font-size:10px; color:var(--muted); font-family:var(--MONO); }
        .au-loc { font-size:12px; color:var(--fg2); }
        .au-meta { font-size:11px; color:var(--muted); font-family:var(--MONO); }
        .au-plan { font-family:var(--MONO); font-size:9px; padding:2px 8px; border-radius:100px; border:1px solid; }
        .au-plan--free { color:var(--muted); border-color:var(--border); }
        .au-plan--monthly { color:var(--gold2); border-color:rgba(196,150,58,.35); background:rgba(196,150,58,.06); }
        .au-plan--lifetime { color:#e8b84b; border-color:rgba(232,184,75,.45); background:rgba(232,184,75,.1); }
        .au-num { font-family:var(--MONO); font-size:12px; color:var(--fg2); }
        .au-push-ok { color:#22c55e; font-size:13px; }
        .au-push-no { color:var(--muted); }
        @media(max-width:900px){ .au-layout{grid-template-columns:1fr} }
      `}</style>
    </>
  )
}

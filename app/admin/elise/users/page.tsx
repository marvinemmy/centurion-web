'use client'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

interface User {
  id: string; email: string; created_at: string; first_name: string; last_name: string
  country: string; city: string; plan: string; language: string
  contribution_score: number; p2p_credits: number; xp: number
  streak_days: number; last_activity_date: string; onboarding_completed: boolean; phone: string
  last_session: string; first_session: string; session_count: number
  device_model: string; device_brand: string; device_os: string; device_os_version: string
  device_memory_mb: number; app_version: string
  lessons_done: number; courses_started: number
  p2p_minutes: number; credits_earned: number; league_level: number
  unlocks_count: number; node_id: string
  last_purchase: string; last_purchased_at: string; purchase_count: number
  geo_city: string; geo_country: string; geo_ip: string
}

interface UsersResponse {
  total: number
  users: User[]
  meta: { countries: string[]; plans: string[]; languages: string[] }
}

const SORTS = [
  ['created_at', 'Inscription'], ['last_session', 'Dernière session'], ['lessons_done', 'Leçons'],
  ['p2p_minutes', 'Minutes P2P'], ['xp', 'XP'], ['streak_days', 'Streak'],
  ['contribution_score', 'Score'], ['credits_earned', 'Crédits'], ['session_count', 'Sessions'],
  ['courses_started', 'Cours'], ['unlocks_count', 'Déblocages'], ['country', 'Pays'],
  ['email', 'Email'],
]

function fmt(d: string) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: '2-digit' })
}
function fmtDur(min: number) {
  if (!min) return '—'
  if (min < 60) return `${min}m`
  return `${Math.round(min / 60)}h`
}

export default function EliseUsersPage() {
  const [data, setData] = useState<UsersResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('created_at')
  const [country, setCountry] = useState('')
  const [plan, setPlan] = useState('')
  const [language, setLanguage] = useState('')
  const [hasPurchased, setHasPurchased] = useState('')
  const [hasP2P, setHasP2P] = useState('')
  const [minXP, setMinXP] = useState('')
  const [minStreak, setMinStreak] = useState('')
  const [os, setOs] = useState('')
  const [offset, setOffset] = useState(0)
  const [limit] = useState(100)

  const fetch_ = useCallback(async () => {
    setLoading(true)
    setError(null)
    const params = new URLSearchParams({ sort, limit: String(limit), offset: String(offset) })
    if (search) params.set('search', search)
    if (country) params.set('country', country)
    if (plan) params.set('plan', plan)
    if (language) params.set('language', language)
    if (hasPurchased === 'yes') params.set('has_purchased', 'true')
    if (hasPurchased === 'no') params.set('has_purchased', 'false')
    if (hasP2P === 'yes') params.set('has_p2p', 'true')
    if (hasP2P === 'no') params.set('has_p2p', 'false')
    if (minXP) params.set('min_xp', minXP)
    if (minStreak) params.set('min_streak', minStreak)
    if (os) params.set('os', os)
    try {
      const res = await fetch(`/api/elise-admin/users?${params}`)
      if (!res.ok) throw new Error(`${res.status}`)
      setData(await res.json())
    } catch (e) { setError(String(e)) }
    finally { setLoading(false) }
  }, [search, sort, country, plan, language, hasPurchased, hasP2P, minXP, minStreak, os, offset, limit])

  useEffect(() => { fetch_() }, [fetch_])
  useEffect(() => { setOffset(0) }, [search, sort, country, plan, language, hasPurchased, hasP2P, minXP, minStreak, os])

  const countries = data?.meta?.countries ?? []
  const plans = data?.meta?.plans ?? []
  const languages = data?.meta?.languages ?? []

  return (
    <>
      <div className="eu-head">
        <div>
          <Link href="/admin/elise" className="eu-back">← Command Center</Link>
          <h1 className="eu-title">Users</h1>
          <p className="eu-sub">{data ? `${data.total.toLocaleString()} utilisateurs` : 'Chargement…'}</p>
        </div>
        <button className="eu-refresh" onClick={fetch_} disabled={loading}>{loading ? '…' : '↻ Rafraîchir'}</button>
      </div>

      <div className="eu-filters glass-card">
        <input className="eu-input" placeholder="Recherche email, prénom, nom…" value={search} onChange={e => setSearch(e.target.value)} />
        <select className="eu-select" value={sort} onChange={e => setSort(e.target.value)}>
          {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select className="eu-select" value={country} onChange={e => setCountry(e.target.value)}>
          <option value="">Tous les pays</option>
          {countries.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="eu-select" value={plan} onChange={e => setPlan(e.target.value)}>
          <option value="">Tous les plans</option>
          {plans.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <select className="eu-select" value={language} onChange={e => setLanguage(e.target.value)}>
          <option value="">Toutes langues</option>
          {languages.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        <select className="eu-select" value={hasPurchased} onChange={e => setHasPurchased(e.target.value)}>
          <option value="">Achat: tous</option>
          <option value="yes">A acheté</option>
          <option value="no">Gratuit</option>
        </select>
        <select className="eu-select" value={hasP2P} onChange={e => setHasP2P(e.target.value)}>
          <option value="">P2P: tous</option>
          <option value="yes">Contribue P2P</option>
          <option value="no">Sans P2P</option>
        </select>
        <select className="eu-select" value={os} onChange={e => setOs(e.target.value)}>
          <option value="">Tous OS</option>
          <option value="ios">iOS</option>
          <option value="android">Android</option>
        </select>
        <div className="eu-filter-row">
          <input className="eu-input-sm" type="number" placeholder="XP min" value={minXP} onChange={e => setMinXP(e.target.value)} />
          <input className="eu-input-sm" type="number" placeholder="Streak min" value={minStreak} onChange={e => setMinStreak(e.target.value)} />
        </div>
      </div>

      {error && <div className="eu-error">{error}</div>}

      <div className="eu-table-wrap">
        <table className="eu-table">
          <thead>
            <tr>
              <th>Utilisateur</th>
              <th>Localisation</th>
              <th>Plan / OS</th>
              <th>Activité</th>
              <th>Apprentissage</th>
              <th>P2P</th>
              <th>Achat</th>
              <th>Appareil</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {(data?.users ?? []).map(u => (
              <tr key={u.id}>
                <td>
                  <div className="eu-user-name">{[u.first_name, u.last_name].filter(Boolean).join(' ') || '—'}</div>
                  <div className="eu-user-email">{u.email}</div>
                  <div className="eu-meta">Inscrit {fmt(u.created_at)}</div>
                  {u.language && <div className="eu-tag">{u.language}</div>}
                </td>
                <td>
                  <div className="eu-loc">{[u.city || u.geo_city, u.country || u.geo_country].filter(Boolean).join(', ') || '—'}</div>
                  {u.geo_ip && <div className="eu-meta">{u.geo_ip}</div>}
                  {u.phone && <div className="eu-meta">{u.phone}</div>}
                </td>
                <td>
                  <span className={`eu-plan eu-plan--${u.plan}`}>{(u.plan || 'free').toUpperCase()}</span>
                  {u.device_os && <div className="eu-meta">{u.device_os}</div>}
                  {u.app_version && <div className="eu-meta">v{u.app_version}</div>}
                </td>
                <td>
                  <div className="eu-num">{u.session_count || 0} sessions</div>
                  <div className="eu-meta">Dernière {fmt(u.last_session)}</div>
                  <div className="eu-meta">Première {fmt(u.first_session)}</div>
                  {u.streak_days > 0 && <div className="eu-streak">{u.streak_days}j 🔥</div>}
                </td>
                <td>
                  <div className="eu-num">{u.lessons_done || 0} leçons</div>
                  <div className="eu-meta">{u.courses_started || 0} cours</div>
                  {u.xp > 0 && <div className="eu-meta">{u.xp} XP</div>}
                  {u.league_level && <div className="eu-meta">Ligue {u.league_level}</div>}
                </td>
                <td>
                  {u.p2p_minutes > 0 ? (
                    <>
                      <div className="eu-num">{fmtDur(u.p2p_minutes)}</div>
                      <div className="eu-meta">{u.credits_earned || 0} crédits</div>
                      <div className="eu-meta">Score {u.contribution_score || 0}</div>
                    </>
                  ) : <span className="eu-none">—</span>}
                </td>
                <td>
                  {u.purchase_count > 0 ? (
                    <>
                      <div className="eu-purchase">{u.last_purchase}</div>
                      <div className="eu-meta">{fmt(u.last_purchased_at)}</div>
                      {u.purchase_count > 1 && <div className="eu-meta">{u.purchase_count} achats</div>}
                    </>
                  ) : <span className="eu-none">Gratuit</span>}
                </td>
                <td>
                  {u.device_model ? (
                    <>
                      <div className="eu-device">{u.device_brand} {u.device_model}</div>
                      {u.device_memory_mb > 0 && <div className="eu-meta">{Math.round(u.device_memory_mb / 1024)}GB RAM</div>}
                      {u.device_os_version && <div className="eu-meta">{u.device_os} {u.device_os_version}</div>}
                    </>
                  ) : <span className="eu-none">—</span>}
                </td>
                <td>
                  <Link href={`/admin/elise/users/${u.id}`} className="eu-view">Voir →</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && (!data?.users?.length) && <div className="eu-empty">Aucun utilisateur trouvé.</div>}
        {loading && <div className="eu-loading">Chargement…</div>}
      </div>

      {data && data.total > limit && (
        <div className="eu-pagination">
          <button className="eu-page-btn" onClick={() => setOffset(Math.max(0, offset - limit))} disabled={offset === 0}>← Préc.</button>
          <span className="eu-page-info">{offset + 1}–{Math.min(offset + limit, data.total)} / {data.total}</span>
          <button className="eu-page-btn" onClick={() => setOffset(offset + limit)} disabled={offset + limit >= data.total}>Suiv. →</button>
        </div>
      )}

      <style>{`
        .eu-head { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:32px; }
        .eu-back { font-family:var(--MONO); font-size:10px; letter-spacing:.12em; color:var(--muted); text-decoration:none; display:block; margin-bottom:8px; }
        .eu-back:hover { color:var(--gold2); }
        .eu-title { font-family:var(--H); font-size:clamp(24px,3vw,36px); font-weight:900; letter-spacing:-.04em; margin:0 0 4px; }
        .eu-sub { font-size:13px; color:var(--muted); }
        .eu-refresh { font-family:var(--MONO); font-size:10px; letter-spacing:.1em; background:none; border:1px solid var(--border); color:var(--muted); padding:8px 14px; border-radius:6px; cursor:pointer; transition:all .2s; }
        .eu-refresh:hover:not(:disabled) { border-color:var(--gold2); color:var(--gold2); }
        .eu-filters { padding:16px; display:flex; flex-wrap:wrap; gap:8px; margin-bottom:20px; }
        .eu-input { background:rgba(255,255,255,.04); border:1px solid var(--border); color:var(--fg); padding:8px 12px; border-radius:6px; font-size:12px; flex:1; min-width:200px; }
        .eu-select { background:rgba(255,255,255,.04); border:1px solid var(--border); color:var(--fg); padding:8px 10px; border-radius:6px; font-size:11px; font-family:var(--MONO); cursor:pointer; }
        .eu-filter-row { display:flex; gap:8px; }
        .eu-input-sm { background:rgba(255,255,255,.04); border:1px solid var(--border); color:var(--fg); padding:8px 10px; border-radius:6px; font-size:11px; width:90px; }
        .eu-error { background:rgba(239,68,68,.08); border:1px solid rgba(239,68,68,.25); color:#f87171; padding:12px 16px; border-radius:8px; font-size:13px; margin-bottom:16px; }
        .eu-table-wrap { overflow-x:auto; }
        .eu-table { width:100%; border-collapse:collapse; font-size:12px; }
        .eu-table th { font-family:var(--MONO); font-size:8px; letter-spacing:.12em; text-transform:uppercase; color:var(--muted); padding:10px 14px; text-align:left; border-bottom:1px solid var(--border); background:rgba(255,255,255,.02); white-space:nowrap; }
        .eu-table td { padding:12px 14px; border-bottom:1px solid rgba(255,255,255,.04); vertical-align:top; }
        .eu-table tr:hover td { background:rgba(255,255,255,.02); }
        .eu-user-name { font-weight:600; color:var(--fg); margin-bottom:2px; }
        .eu-user-email { color:var(--muted); font-size:11px; margin-bottom:3px; }
        .eu-meta { color:var(--muted); font-size:10px; font-family:var(--MONO); margin-top:2px; }
        .eu-tag { font-family:var(--MONO); font-size:9px; padding:1px 6px; border-radius:100px; border:1px solid var(--border); color:var(--muted); display:inline-block; margin-top:3px; }
        .eu-loc { color:var(--fg2); font-size:12px; }
        .eu-plan { font-family:var(--MONO); font-size:9px; letter-spacing:.1em; padding:3px 8px; border-radius:100px; border:1px solid; }
        .eu-plan--free { color:var(--muted); border-color:var(--border); }
        .eu-plan--monthly { color:var(--gold2); border-color:rgba(196,150,58,.35); background:rgba(196,150,58,.06); }
        .eu-plan--lifetime { color:#e8b84b; border-color:rgba(232,184,75,.45); background:rgba(232,184,75,.1); }
        .eu-num { font-family:var(--MONO); font-size:13px; color:var(--fg); }
        .eu-streak { font-size:11px; color:#f97316; margin-top:3px; }
        .eu-none { color:var(--muted); font-size:11px; }
        .eu-purchase { font-family:var(--MONO); font-size:11px; color:var(--gold2); }
        .eu-device { font-size:11px; color:var(--fg2); }
        .eu-view { font-family:var(--MONO); font-size:10px; letter-spacing:.08em; color:var(--gold2); text-decoration:none; padding:5px 10px; border:1px solid rgba(196,150,58,.3); border-radius:4px; white-space:nowrap; }
        .eu-view:hover { background:rgba(196,150,58,.08); }
        .eu-empty, .eu-loading { text-align:center; padding:60px; color:var(--muted); font-size:13px; }
        .eu-pagination { display:flex; align-items:center; justify-content:center; gap:20px; margin-top:24px; }
        .eu-page-btn { font-family:var(--MONO); font-size:10px; background:none; border:1px solid var(--border); color:var(--muted); padding:8px 16px; border-radius:6px; cursor:pointer; }
        .eu-page-btn:hover:not(:disabled) { border-color:var(--gold2); color:var(--gold2); }
        .eu-page-btn:disabled { opacity:.3; cursor:default; }
        .eu-page-info { font-family:var(--MONO); font-size:11px; color:var(--muted); }
      `}</style>
    </>
  )
}

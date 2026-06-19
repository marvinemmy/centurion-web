import { eliseAdmin } from '@/lib/elise-admin'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Élise — Leagues' }
export const dynamic = 'force-dynamic'

interface Standing {
  email: string; first_name: string; last_name: string
  league_level: number; league_name: string; league_icon: string
  xp_this_week: number; rank: number; week_start: string
  promoted: boolean; demoted: boolean
}
interface LeaguesResp { current_week: string; standings: Standing[] }

export default async function LeaguesPage() {
  let data: LeaguesResp = { current_week: '', standings: [] }
  let error: string | null = null
  try { data = await eliseAdmin<LeaguesResp>('leagues') } catch (e) { error = String(e) }

  const byLevel: Record<number, Standing[]> = {}
  data.standings.forEach(s => {
    if (!byLevel[s.league_level]) byLevel[s.league_level] = []
    byLevel[s.league_level].push(s)
  })
  const levels = Object.keys(byLevel).map(Number).sort((a, b) => b - a)

  const promoted = data.standings.filter(s => s.promoted).length
  const demoted = data.standings.filter(s => s.demoted).length

  return (
    <>
      <div className="lg-head">
        <Link href="/admin/elise" className="lg-back">← Command Center</Link>
        <h1 className="lg-title">Leagues</h1>
        <p className="lg-sub">Semaine {data.current_week} · {data.standings.length} joueurs · {promoted} promus · {demoted} rétrogradés</p>
      </div>

      {error && <div className="lg-error">{error}</div>}

      <div className="lg-kpis">
        {[
          { l: 'Joueurs actifs', v: data.standings.length },
          { l: 'Ligues distinctes', v: levels.length },
          { l: 'Promus', v: promoted },
          { l: 'Rétrogradés', v: demoted },
        ].map((k, i) => (
          <div key={i} className="glass-card lg-kpi">
            <div className="lg-kpi-val">{k.v}</div>
            <div className="lg-kpi-label">{k.l}</div>
          </div>
        ))}
      </div>

      {levels.map(level => {
        const group = byLevel[level]
        const first = group[0]
        return (
          <div key={level} className="lg-group">
            <div className="lg-group-head">
              <span className="lg-group-icon">{first?.league_icon}</span>
              <span className="lg-group-name">{first?.league_name || `Ligue ${level}`}</span>
              <span className="lg-group-count">{group.length} joueurs</span>
            </div>
            <div className="lg-table-wrap">
              <table className="lg-table">
                <thead>
                  <tr><th>Rang</th><th>Joueur</th><th>Email</th><th>XP semaine</th><th>Statut</th></tr>
                </thead>
                <tbody>
                  {group.sort((a, b) => a.rank - b.rank).map((s, i) => (
                    <tr key={i}>
                      <td className="lg-rank">#{s.rank}</td>
                      <td>
                        <span className="lg-player">{[s.first_name, s.last_name].filter(Boolean).join(' ') || '—'}</span>
                      </td>
                      <td className="lg-email">{s.email}</td>
                      <td className="lg-xp">{s.xp_this_week.toLocaleString()} XP</td>
                      <td>
                        {s.promoted && <span className="lg-badge-promoted">↑ PROMU</span>}
                        {s.demoted && <span className="lg-badge-demoted">↓ RÉTROGRADÉ</span>}
                        {!s.promoted && !s.demoted && <span className="lg-badge-stable">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      })}

      {!data.standings.length && !error && (
        <div className="lg-empty">Aucune donnée de ligue pour cette semaine.</div>
      )}

      <style>{`
        .lg-head { margin-bottom:32px; }
        .lg-back { font-family:var(--MONO); font-size:10px; letter-spacing:.12em; color:var(--muted); text-decoration:none; display:block; margin-bottom:8px; }
        .lg-back:hover { color:var(--gold2); }
        .lg-title { font-family:var(--H); font-size:clamp(24px,3vw,36px); font-weight:900; letter-spacing:-.04em; margin:0 0 4px; }
        .lg-sub { font-size:13px; color:var(--muted); }
        .lg-error { background:rgba(239,68,68,.08); border:1px solid rgba(239,68,68,.25); color:#f87171; padding:12px 16px; border-radius:8px; font-size:13px; margin-bottom:16px; }
        .lg-kpis { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:32px; }
        .lg-kpi { padding:20px; }
        .lg-kpi-val { font-family:var(--MONO); font-size:26px; letter-spacing:-.04em; color:var(--fg); margin-bottom:4px; }
        .lg-kpi-label { font-family:var(--H); font-size:11px; color:var(--muted); }
        .lg-group { margin-bottom:32px; }
        .lg-group-head { display:flex; align-items:center; gap:10px; margin-bottom:12px; }
        .lg-group-icon { font-size:20px; }
        .lg-group-name { font-family:var(--H); font-size:16px; font-weight:800; }
        .lg-group-count { font-family:var(--MONO); font-size:10px; color:var(--muted); margin-left:auto; }
        .lg-table-wrap { overflow-x:auto; border:1px solid var(--border); border-radius:8px; }
        .lg-table { width:100%; border-collapse:collapse; font-size:12px; }
        .lg-table th { font-family:var(--MONO); font-size:8px; letter-spacing:.12em; text-transform:uppercase; color:var(--muted); padding:10px 14px; text-align:left; border-bottom:1px solid var(--border); background:rgba(255,255,255,.02); }
        .lg-table td { padding:10px 14px; border-bottom:1px solid rgba(255,255,255,.04); }
        .lg-table tr:last-child td { border-bottom:none; }
        .lg-table tr:hover td { background:rgba(255,255,255,.02); }
        .lg-rank { font-family:var(--MONO); font-size:12px; color:var(--muted); width:48px; }
        .lg-player { font-size:13px; color:var(--fg); font-weight:500; }
        .lg-email { font-family:var(--MONO); font-size:10px; color:var(--muted); }
        .lg-xp { font-family:var(--MONO); font-size:13px; color:var(--gold2); }
        .lg-badge-promoted { font-family:var(--MONO); font-size:9px; padding:2px 8px; border-radius:4px; background:rgba(34,197,94,.1); color:#22c55e; border:1px solid rgba(34,197,94,.25); }
        .lg-badge-demoted { font-family:var(--MONO); font-size:9px; padding:2px 8px; border-radius:4px; background:rgba(239,68,68,.08); color:#f87171; border:1px solid rgba(239,68,68,.2); }
        .lg-badge-stable { color:var(--muted); font-size:12px; }
        .lg-empty { text-align:center; padding:60px; color:var(--muted); font-size:13px; }
        @media(max-width:800px){ .lg-kpis{grid-template-columns:repeat(2,1fr)} }
      `}</style>
    </>
  )
}

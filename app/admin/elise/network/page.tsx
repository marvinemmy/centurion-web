import { eliseAdmin } from '@/lib/elise-admin'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Élise — P2P Network' }
export const dynamic = 'force-dynamic'

interface NodeFeature {
  properties: { uuid: string; city: string; country: string; credits_earned: number; gpu_model: string; last_p2p: string }
}
interface GeoJSON { features: NodeFeature[] }

function fmt(d: string) {
  if (!d) return '—'
  return new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export default async function NetworkPage() {
  let geo: GeoJSON | null = null
  let error: string | null = null
  try { geo = await eliseAdmin<GeoJSON>('nodes/map') } catch (e) { error = String(e) }

  const nodes = (geo?.features ?? []).map(f => f.properties)

  const byCountry: Record<string, number> = {}
  nodes.forEach(n => { byCountry[n.country || 'Unknown'] = (byCountry[n.country || 'Unknown'] ?? 0) + 1 })
  const countries = Object.entries(byCountry).sort((a, b) => b[1] - a[1])

  const totalCredits = nodes.reduce((acc, n) => acc + (n.credits_earned || 0), 0)

  const now = Date.now()
  const activeNodes = nodes.filter(n => n.last_p2p && (now - new Date(n.last_p2p).getTime()) < 3600000)

  return (
    <>
      <div className="nw-head">
        <div>
          <Link href="/admin/elise" className="nw-back">← Command Center</Link>
          <h1 className="nw-title">P2P Network</h1>
          <p className="nw-sub">{nodes.length} nœuds connus · {activeNodes.length} actifs (1h) · {totalCredits.toLocaleString()} crédits distribués</p>
        </div>
      </div>

      {error && <div className="nw-error">{error}</div>}

      <div className="nw-kpis">
        {[
          { l: 'Nœuds total', v: nodes.length },
          { l: 'Actifs (1h)', v: activeNodes.length },
          { l: 'Pays couverts', v: countries.length },
          { l: 'Crédits distribués', v: totalCredits.toLocaleString() },
        ].map((k, i) => (
          <div key={i} className="nw-kpi glass-card">
            <div className="nw-kpi-val">{k.v}</div>
            <div className="nw-kpi-label">{k.l}</div>
          </div>
        ))}
      </div>

      <div className="nw-layout">
        <div>
          <div className="nw-section-title">Par pays</div>
          <div className="glass-card nw-country-list">
            {countries.map(([c, n]) => (
              <div key={c} className="nw-country-row">
                <span>{c}</span>
                <div className="nw-country-right">
                  <div className="nw-bar" style={{ width: `${Math.round(n / nodes.length * 120)}px` }} />
                  <span className="nw-num">{n}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <div className="nw-section-title">Tous les nœuds</div>
          <div className="nw-table-wrap">
            <table className="nw-table">
              <thead>
                <tr><th>UUID</th><th>Localisation</th><th>Appareil</th><th>Crédits</th><th>Dernière contribution</th><th>Statut</th></tr>
              </thead>
              <tbody>
                {nodes.map(n => {
                  const isActive = n.last_p2p && (now - new Date(n.last_p2p).getTime()) < 3600000
                  return (
                    <tr key={n.uuid}>
                      <td><span className="nw-uuid">{n.uuid?.slice(0, 12)}…</span></td>
                      <td>{[n.city, n.country].filter(Boolean).join(', ') || '—'}</td>
                      <td>{n.gpu_model || '—'}</td>
                      <td className="nw-num">{n.credits_earned || 0}</td>
                      <td className="nw-mono">{fmt(n.last_p2p)}</td>
                      <td><span className={`nw-status ${isActive ? 'nw-status--active' : 'nw-status--idle'}`}>{isActive ? 'Actif' : 'Inactif'}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <style>{`
        .nw-head { margin-bottom:32px; }
        .nw-back { font-family:var(--MONO); font-size:10px; letter-spacing:.12em; color:var(--muted); text-decoration:none; display:block; margin-bottom:8px; }
        .nw-back:hover { color:var(--gold2); }
        .nw-title { font-family:var(--H); font-size:clamp(24px,3vw,36px); font-weight:900; letter-spacing:-.04em; margin:0 0 4px; }
        .nw-sub { font-size:13px; color:var(--muted); }
        .nw-error { background:rgba(239,68,68,.08); border:1px solid rgba(239,68,68,.25); color:#f87171; padding:12px 16px; border-radius:8px; font-size:13px; margin-bottom:16px; }
        .nw-kpis { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:32px; }
        .nw-kpi { padding:20px; }
        .nw-kpi-val { font-family:var(--MONO); font-size:28px; letter-spacing:-.04em; color:var(--fg); margin-bottom:4px; }
        .nw-kpi-label { font-family:var(--H); font-size:11px; color:var(--muted); }
        .nw-layout { display:grid; grid-template-columns:280px 1fr; gap:24px; }
        .nw-section-title { font-family:var(--MONO); font-size:9px; letter-spacing:.2em; text-transform:uppercase; color:var(--gold2); margin-bottom:12px; }
        .nw-country-list { padding:0; overflow:hidden; }
        .nw-country-row { display:flex; justify-content:space-between; align-items:center; padding:10px 16px; border-bottom:1px solid var(--border); font-size:12px; color:var(--fg2); }
        .nw-country-row:last-child { border-bottom:none; }
        .nw-country-right { display:flex; align-items:center; gap:8px; }
        .nw-bar { height:3px; background:rgba(196,150,58,.4); border-radius:2px; min-width:4px; }
        .nw-num { font-family:var(--MONO); font-size:12px; color:var(--gold2); min-width:24px; text-align:right; }
        .nw-table-wrap { overflow-x:auto; border:1px solid var(--border); border-radius:8px; }
        .nw-table { width:100%; border-collapse:collapse; font-size:12px; }
        .nw-table th { font-family:var(--MONO); font-size:8px; letter-spacing:.12em; text-transform:uppercase; color:var(--muted); padding:10px 14px; text-align:left; border-bottom:1px solid var(--border); background:rgba(255,255,255,.02); }
        .nw-table td { padding:10px 14px; border-bottom:1px solid rgba(255,255,255,.04); color:var(--fg2); }
        .nw-table tr:last-child td { border-bottom:none; }
        .nw-table tr:hover td { background:rgba(255,255,255,.02); }
        .nw-uuid { font-family:var(--MONO); font-size:10px; color:var(--muted); }
        .nw-mono { font-family:var(--MONO); font-size:11px; color:var(--muted); }
        .nw-status { font-family:var(--MONO); font-size:9px; padding:2px 8px; border-radius:100px; }
        .nw-status--active { background:rgba(34,197,94,.12); color:#22c55e; border:1px solid rgba(34,197,94,.3); }
        .nw-status--idle { background:rgba(255,255,255,.04); color:var(--muted); border:1px solid var(--border); }
        @media(max-width:900px){ .nw-kpis{grid-template-columns:repeat(2,1fr)} .nw-layout{grid-template-columns:1fr} }
      `}</style>
    </>
  )
}

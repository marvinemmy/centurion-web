import { eliseAdmin } from '@/lib/elise-admin'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Élise — Command Center' }
export const dynamic = 'force-dynamic'

interface Stats {
  users: { total: number; active_today: number; active_week: number; active_month: number; new_this_week: number }
  content: { total_courses: number; total_podcast_series: number; lessons_completed_total: number }
  p2p: { nodes_active_1h: number; total_minutes_contributed: number; total_credits_earned: number }
  devices: { device_os: string; cnt: number }[]
  top_courses: { title: string; category: string; learners: number }[]
}

function Stat({ label, value, sub, href }: { label: string; value: string | number; sub?: string; href: string }) {
  return (
    <Link href={href} className="ec-stat glass-card">
      <div className="ec-stat-val">{typeof value === 'number' ? value.toLocaleString() : value}</div>
      <div className="ec-stat-label">{label}</div>
      {sub && <div className="ec-stat-sub">{sub}</div>}
    </Link>
  )
}

export default async function EliseCommandCenter() {
  let stats: Stats | null = null
  let error: string | null = null
  try {
    stats = await eliseAdmin<Stats>('stats')
  } catch (e) {
    error = String(e)
  }

  const sections = [
    { href: '/admin/elise/users', icon: '◉', label: 'Users', desc: 'Tous les utilisateurs — profil, localisation, appareil, activité, paiements' },
    { href: '/admin/elise/network', icon: '⬢', label: 'P2P Network', desc: 'Nœuds actifs, contribution, crédits, carte géographique' },
    { href: '/admin/elise/activity', icon: '◌', label: 'Activity', desc: 'DAU / leçons / P2P / inscriptions — 30 jours' },
    { href: '/admin/elise/courses', icon: '◈', label: 'Courses Stats', desc: 'Learners, completions, ratings par cours' },
    { href: '/admin/elise/funnel', icon: '▽', label: 'Funnel', desc: 'Install → achat, events funnel, profil acheteurs' },
    { href: '/admin/elise/audiences', icon: '◎', label: 'Audiences', desc: 'Segments audience, ciblage ads, recalcul' },
    { href: '/admin/elise/leagues', icon: '◆', label: 'Leagues', desc: 'Classements ligues hebdomadaires, XP, promotions' },
    { href: '/admin/elise/elise-ai', icon: '◑', label: 'Élise AI', desc: 'Conversations, stats messages, historique entraînement' },
    { href: '/admin/elise/apk', icon: '▤', label: 'APK', desc: 'Distribution APK, version active, upload' },
  ]

  return (
    <>
      <div className="ec-head">
        <div>
          <div className="ec-breadcrumb">ÉLISE</div>
          <h1 className="ec-title">Command Center</h1>
          <p className="ec-sub">Visibilité totale — réseau, utilisateurs, revenus, agents</p>
        </div>
        {stats && (
          <div className="ec-pulse">
            <span className="ec-pulse-dot" />
            <span>{stats.p2p.nodes_active_1h} nœud{stats.p2p.nodes_active_1h !== 1 ? 's' : ''} actif{stats.p2p.nodes_active_1h !== 1 ? 's' : ''}</span>
          </div>
        )}
      </div>

      {error && (
    <div className="ec-error">
      <strong>Serveur Élise inaccessible.</strong><br/>
      <span style={{fontSize:12,opacity:.8}}>Vérifie la variable <code>ELISE_API_URL</code> dans Vercel → Settings → Environment Variables.<br/>
      Va sur <strong>render.com</strong> → ton service → copie l'URL publique (ex: https://ton-service.onrender.com) et mets-la dans Vercel.</span><br/>
      <span style={{fontSize:11,opacity:.55,fontFamily:'monospace'}}>{error}</span>
    </div>
  )}

      {stats && (
        <>
          <div className="ec-kpi-grid">
            <Stat label="Total Users" value={stats.users.total} sub={`+${stats.users.new_this_week} cette semaine`} href="/admin/elise/users" />
            <Stat label="Actifs aujourd'hui" value={stats.users.active_today} sub={`${stats.users.active_week} cette semaine`} href="/admin/elise/activity" />
            <Stat label="Actifs ce mois" value={stats.users.active_month} href="/admin/elise/activity" />
            <Stat label="Cours publiés" value={stats.content.total_courses} sub={`${stats.content.total_podcast_series} séries podcast`} href="/admin/elise/courses" />
            <Stat label="Leçons complétées" value={stats.content.lessons_completed_total} href="/admin/elise/courses" />
            <Stat label="Nœuds P2P (1h)" value={stats.p2p.nodes_active_1h} sub="actifs en ce moment" href="/admin/elise/network" />
            <Stat label="Minutes P2P total" value={stats.p2p.total_minutes_contributed} href="/admin/elise/network" />
            <Stat label="Crédits distribués" value={stats.p2p.total_credits_earned} href="/admin/elise/network" />
          </div>

          <div className="ec-two-col">
            <div className="glass-card ec-card">
              <div className="ec-card-title">Top Cours</div>
              <table className="ec-mini-table">
                <thead><tr><th>Cours</th><th>Catégorie</th><th>Apprenants</th></tr></thead>
                <tbody>
                  {stats.top_courses.map((c, i) => (
                    <tr key={i}>
                      <td>{c.title}</td>
                      <td><span className="ec-tag">{c.category}</span></td>
                      <td className="ec-num">{c.learners}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="glass-card ec-card">
              <div className="ec-card-title">Devices</div>
              <div className="ec-device-list">
                {stats.devices.map((d, i) => (
                  <div key={i} className="ec-device-row">
                    <span>{d.device_os || 'Unknown'}</span>
                    <span className="ec-num">{d.cnt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      <div className="ec-section-title">Sections</div>
      <div className="ec-sections">
        {sections.map(s => (
          <Link key={s.href} href={s.href} className="ec-section glass-card">
            <span className="ec-section-icon">{s.icon}</span>
            <div>
              <div className="ec-section-label">{s.label}</div>
              <div className="ec-section-desc">{s.desc}</div>
            </div>
          </Link>
        ))}
      </div>

      <style>{`
        .ec-head { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:40px; }
        .ec-breadcrumb { font-family:var(--MONO); font-size:9px; letter-spacing:.2em; color:var(--gold2); margin-bottom:8px; }
        .ec-title { font-family:var(--H); font-size:clamp(28px,4vw,44px); font-weight:900; letter-spacing:-.04em; margin:0 0 6px; }
        .ec-sub { font-size:13px; color:var(--muted); }
        .ec-pulse { display:flex; align-items:center; gap:8px; font-family:var(--MONO); font-size:11px; color:var(--gold2); margin-top:8px; }
        .ec-pulse-dot { width:8px; height:8px; border-radius:50%; background:#22c55e; box-shadow:0 0 8px #22c55e; animation:pulse 2s infinite; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
        .ec-error { background:rgba(239,68,68,.08); border:1px solid rgba(239,68,68,.25); color:#f87171; padding:16px; border-radius:8px; font-size:13px; margin-bottom:24px; }
        .ec-kpi-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:32px; }
        .ec-stat { padding:20px; text-decoration:none; display:flex; flex-direction:column; gap:4px; transition:border-color .2s; }
        .ec-stat:hover { border-color:rgba(196,150,58,.3); }
        .ec-stat-val { font-family:var(--MONO); font-size:28px; font-weight:400; letter-spacing:-.04em; color:var(--fg); line-height:1; }
        .ec-stat-label { font-family:var(--H); font-size:11px; font-weight:700; color:var(--fg2); }
        .ec-stat-sub { font-size:10px; color:var(--muted); }
        .ec-two-col { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:40px; }
        .ec-card { padding:20px; }
        .ec-card-title { font-family:var(--MONO); font-size:9px; letter-spacing:.15em; text-transform:uppercase; color:var(--muted); margin-bottom:16px; }
        .ec-mini-table { width:100%; border-collapse:collapse; font-size:12px; }
        .ec-mini-table th { font-family:var(--MONO); font-size:8px; letter-spacing:.12em; text-transform:uppercase; color:var(--muted); padding:0 8px 8px 0; text-align:left; }
        .ec-mini-table td { padding:8px 8px 8px 0; border-top:1px solid var(--border); color:var(--fg2); }
        .ec-tag { font-family:var(--MONO); font-size:9px; padding:2px 8px; border-radius:100px; border:1px solid var(--border); color:var(--muted); }
        .ec-num { font-family:var(--MONO); font-size:13px; color:var(--gold2); text-align:right; }
        .ec-device-list { display:flex; flex-direction:column; gap:8px; }
        .ec-device-row { display:flex; justify-content:space-between; font-size:13px; color:var(--fg2); padding:8px 0; border-top:1px solid var(--border); }
        .ec-section-title { font-family:var(--H); font-size:14px; font-weight:800; margin-bottom:16px; }
        .ec-sections { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; }
        .ec-section { padding:20px; text-decoration:none; display:flex; align-items:flex-start; gap:14px; transition:border-color .2s; }
        .ec-section:hover { border-color:rgba(196,150,58,.3); }
        .ec-section-icon { font-size:18px; color:var(--gold2); flex-shrink:0; margin-top:2px; }
        .ec-section-label { font-family:var(--H); font-size:13px; font-weight:700; margin-bottom:4px; }
        .ec-section-desc { font-size:11px; color:var(--muted); line-height:1.5; }
        @media(max-width:1200px){ .ec-kpi-grid{grid-template-columns:repeat(3,1fr)} .ec-sections{grid-template-columns:repeat(2,1fr)} }
        @media(max-width:800px){ .ec-kpi-grid{grid-template-columns:repeat(2,1fr)} .ec-two-col{grid-template-columns:1fr} .ec-sections{grid-template-columns:1fr} }
      `}</style>
    </>
  )
}

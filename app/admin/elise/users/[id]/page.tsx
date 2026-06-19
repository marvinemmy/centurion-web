import { eliseAdmin } from '@/lib/elise-admin'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

interface UserDetail {
  user: Record<string, unknown>
  sessions: Record<string, unknown>[]
  course_progress: { title: string; category: string; slug: string; total_lessons: number; done_lessons: number; last_activity: string; progress_pct: number }[]
  p2p_history: { day: string; active_min: number; idle_min: number; weighted_min: number; sessions: number; device: string; memory_mb: number }[]
  credits_log: { delta: number; reason: string; item_id: string; created_at: string }[]
  unlocks: { item_id: string; item_type: string; credits_spent: number; unlocked_at: string }[]
  badges: { code: string; name: string; icon: string; earned_at: string }[]
  leagues: { league_level: number; name: string; icon: string; xp_this_week: number; rank: number; week_start: string; promoted: boolean; demoted: boolean }[]
  coach_messages: { role: string; content: string; created_at: string }[]
  location: { city: string; country: string; ip: string; updated_at: string } | null
}

function fmt(d: unknown) {
  if (!d) return '—'
  return new Date(String(d)).toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' })
}
function fmtDay(d: string) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: '2-digit' })
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="ud-section">
      <div className="ud-section-title">{title}</div>
      {children}
    </div>
  )
}

function Row({ label, value }: { label: string; value: unknown }) {
  const v = value === null || value === undefined || value === '' ? '—' : String(value)
  return (
    <div className="ud-row">
      <span className="ud-row-label">{label}</span>
      <span className="ud-row-val">{v}</span>
    </div>
  )
}

export default async function UserDetailPage({ params }: { params: { id: string } }) {
  let data: UserDetail
  try {
    data = await eliseAdmin<UserDetail>(`users/${params.id}`)
  } catch {
    notFound()
  }

  const u = data.user
  const totalP2P = data.p2p_history.reduce((acc, d) => acc + d.active_min, 0)
  const totalCredits = data.credits_log.reduce((acc, c) => acc + c.delta, 0)

  return (
    <>
      <div className="ud-head">
        <div>
          <Link href="/admin/elise/users" className="ud-back">← Users</Link>
          <h1 className="ud-title">{[u.first_name, u.last_name].filter(Boolean).join(' ') || String(u.email)}</h1>
          <p className="ud-sub">{String(u.email)} · {String(u.id).slice(0, 16)}…</p>
        </div>
        <div className="ud-badges-inline">
          {data.badges.map(b => (
            <span key={b.code} className="ud-badge-chip" title={`${b.name} — ${fmtDay(b.earned_at)}`}>{b.icon} {b.name}</span>
          ))}
        </div>
      </div>

      <div className="ud-grid">
        {/* Profil complet */}
        <Section title="Profil">
          <div className="ud-card glass-card">
            <Row label="ID" value={u.id} />
            <Row label="Email" value={u.email} />
            <Row label="Prénom" value={u.first_name} />
            <Row label="Nom" value={u.last_name} />
            <Row label="Téléphone" value={u.phone} />
            <Row label="Langue" value={u.language} />
            <Row label="Plan" value={u.plan} />
            <Row label="Pays" value={u.country} />
            <Row label="Ville" value={u.city} />
            <Row label="Inscrit le" value={fmt(u.created_at)} />
            <Row label="Onboarding" value={u.onboarding_completed ? 'Complété' : 'Incomplet'} />
            <Row label="Node ID P2P" value={u.node_id} />
          </div>
        </Section>

        {/* Localisation */}
        <Section title="Localisation réseau">
          <div className="ud-card glass-card">
            {data.location ? (
              <>
                <Row label="Ville" value={data.location.city} />
                <Row label="Pays" value={data.location.country} />
                <Row label="IP" value={data.location.ip} />
                <Row label="Mis à jour" value={fmt(data.location.updated_at)} />
              </>
            ) : <div className="ud-none">Aucune donnée de localisation</div>}
          </div>
        </Section>

        {/* Métriques */}
        <Section title="Métriques">
          <div className="ud-card glass-card">
            <Row label="XP total" value={u.xp} />
            <Row label="Streak" value={`${u.streak_days} jours`} />
            <Row label="Score contribution" value={u.contribution_score} />
            <Row label="Crédits P2P" value={u.p2p_credits} />
            <Row label="Dernière activité" value={fmtDay(String(u.last_activity_date ?? ''))} />
          </div>
        </Section>

        {/* Ligue */}
        <Section title="Ligues">
          <div className="ud-card glass-card">
            {data.leagues.length ? data.leagues.map((l, i) => (
              <div key={i} className="ud-league-row">
                <div>
                  <span className="ud-league-icon">{l.icon}</span>
                  <span className="ud-league-name">{l.name} (niv.{l.league_level})</span>
                  {l.promoted && <span className="ud-badge-promoted">PROMU</span>}
                  {l.demoted && <span className="ud-badge-demoted">RÉTROGRADÉ</span>}
                </div>
                <div className="ud-meta">Rang #{l.rank} · {l.xp_this_week} XP · semaine du {fmtDay(l.week_start)}</div>
              </div>
            )) : <div className="ud-none">Pas encore en ligue</div>}
          </div>
        </Section>
      </div>

      {/* Sessions app */}
      <Section title={`Sessions app (${data.sessions.length})`}>
        <div className="ud-table-wrap">
          <table className="ud-table">
            <thead><tr><th>Date</th><th>Appareil</th><th>OS</th><th>Version OS</th><th>App Version</th></tr></thead>
            <tbody>
              {data.sessions.map((s, i) => (
                <tr key={i}>
                  <td>{fmt(s.opened_at)}</td>
                  <td>{String(s.device_model || '—')}</td>
                  <td>{String(s.device_os || '—')}</td>
                  <td>{String(s.device_os_version || '—')}</td>
                  <td>{String(s.app_version || '—')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Progression cours */}
      <Section title={`Cours (${data.course_progress.length} commencés)`}>
        <div className="ud-table-wrap">
          <table className="ud-table">
            <thead><tr><th>Cours</th><th>Catégorie</th><th>Progression</th><th>Leçons</th><th>Dernière activité</th></tr></thead>
            <tbody>
              {data.course_progress.map((c, i) => (
                <tr key={i}>
                  <td>{c.title}</td>
                  <td><span className="ud-tag">{c.category}</span></td>
                  <td>
                    <div className="ud-progress-bar"><div className="ud-progress-fill" style={{ width: `${c.progress_pct}%` }} /></div>
                    <span className="ud-meta">{c.progress_pct}%</span>
                  </td>
                  <td className="ud-mono">{c.done_lessons}/{c.total_lessons}</td>
                  <td className="ud-meta">{fmtDay(c.last_activity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Historique P2P */}
      <Section title={`P2P (${data.p2p_history.length} jours · ${totalP2P} min total)`}>
        <div className="ud-table-wrap">
          <table className="ud-table">
            <thead><tr><th>Jour</th><th>Actif</th><th>Idle</th><th>Pondéré</th><th>Sessions</th><th>Appareil</th><th>RAM</th></tr></thead>
            <tbody>
              {data.p2p_history.map((h, i) => (
                <tr key={i}>
                  <td>{fmtDay(h.day)}</td>
                  <td className="ud-mono">{h.active_min}m</td>
                  <td className="ud-mono ud-muted">{h.idle_min}m</td>
                  <td className="ud-mono">{h.weighted_min}m</td>
                  <td className="ud-mono">{h.sessions}</td>
                  <td>{h.device || '—'}</td>
                  <td className="ud-mono">{h.memory_mb ? `${Math.round(h.memory_mb / 1024)}GB` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Log crédits */}
      <Section title={`Crédits (${totalCredits >= 0 ? '+' : ''}${totalCredits} net)`}>
        <div className="ud-table-wrap">
          <table className="ud-table">
            <thead><tr><th>Date</th><th>Montant</th><th>Raison</th><th>Référence</th></tr></thead>
            <tbody>
              {data.credits_log.map((c, i) => (
                <tr key={i}>
                  <td>{fmt(c.created_at)}</td>
                  <td><span className={c.delta >= 0 ? 'ud-pos' : 'ud-neg'}>{c.delta >= 0 ? '+' : ''}{c.delta}</span></td>
                  <td>{c.reason || '—'}</td>
                  <td className="ud-mono ud-muted">{c.item_id || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Contenus débloqués */}
      <Section title={`Contenus débloqués (${data.unlocks.length})`}>
        <div className="ud-table-wrap">
          <table className="ud-table">
            <thead><tr><th>ID</th><th>Type</th><th>Crédits dépensés</th><th>Date</th></tr></thead>
            <tbody>
              {data.unlocks.map((u, i) => (
                <tr key={i}>
                  <td className="ud-mono">{u.item_id}</td>
                  <td><span className="ud-tag">{u.item_type}</span></td>
                  <td className="ud-mono">{u.credits_spent}</td>
                  <td>{fmt(u.unlocked_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Messages coach */}
      <Section title={`Coach Élise (${data.coach_messages.length} messages)`}>
        <div className="ud-chat">
          {data.coach_messages.map((m, i) => (
            <div key={i} className={`ud-msg ud-msg--${m.role}`}>
              <div className="ud-msg-role">{m.role}</div>
              <div className="ud-msg-content">{m.content}</div>
              <div className="ud-msg-date">{fmt(m.created_at)}</div>
            </div>
          ))}
        </div>
      </Section>

      <style>{`
        .ud-head { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:32px; flex-wrap:wrap; gap:16px; }
        .ud-back { font-family:var(--MONO); font-size:10px; letter-spacing:.12em; color:var(--muted); text-decoration:none; display:block; margin-bottom:8px; }
        .ud-back:hover { color:var(--gold2); }
        .ud-title { font-family:var(--H); font-size:clamp(22px,3vw,32px); font-weight:900; letter-spacing:-.04em; margin:0 0 4px; }
        .ud-sub { font-size:11px; color:var(--muted); font-family:var(--MONO); }
        .ud-badges-inline { display:flex; flex-wrap:wrap; gap:6px; max-width:400px; justify-content:flex-end; }
        .ud-badge-chip { font-size:10px; padding:4px 10px; border-radius:100px; background:rgba(196,150,58,.1); border:1px solid rgba(196,150,58,.25); color:var(--gold2); }
        .ud-grid { display:grid; grid-template-columns:repeat(2,1fr); gap:16px; margin-bottom:32px; }
        .ud-section { margin-bottom:32px; }
        .ud-section-title { font-family:var(--MONO); font-size:9px; letter-spacing:.2em; text-transform:uppercase; color:var(--gold2); margin-bottom:12px; }
        .ud-card { padding:0; overflow:hidden; }
        .ud-row { display:flex; justify-content:space-between; align-items:center; padding:10px 16px; border-bottom:1px solid var(--border); font-size:12px; }
        .ud-row:last-child { border-bottom:none; }
        .ud-row-label { color:var(--muted); font-family:var(--MONO); font-size:10px; letter-spacing:.06em; }
        .ud-row-val { color:var(--fg); font-size:12px; text-align:right; max-width:60%; word-break:break-all; }
        .ud-none { padding:16px; color:var(--muted); font-size:12px; text-align:center; }
        .ud-meta { font-size:10px; color:var(--muted); font-family:var(--MONO); }
        .ud-muted { color:var(--muted) !important; }
        .ud-mono { font-family:var(--MONO); font-size:11px; color:var(--fg2); }
        .ud-tag { font-family:var(--MONO); font-size:9px; padding:2px 8px; border-radius:100px; border:1px solid var(--border); color:var(--muted); }
        .ud-league-row { padding:10px 16px; border-bottom:1px solid var(--border); }
        .ud-league-icon { font-size:14px; margin-right:6px; }
        .ud-league-name { font-size:13px; color:var(--fg2); }
        .ud-badge-promoted { font-family:var(--MONO); font-size:9px; padding:2px 6px; border-radius:4px; background:rgba(34,197,94,.12); color:#22c55e; margin-left:8px; }
        .ud-badge-demoted { font-family:var(--MONO); font-size:9px; padding:2px 6px; border-radius:4px; background:rgba(239,68,68,.1); color:#f87171; margin-left:8px; }
        .ud-table-wrap { overflow-x:auto; border-radius:8px; border:1px solid var(--border); margin-bottom:8px; }
        .ud-table { width:100%; border-collapse:collapse; font-size:12px; }
        .ud-table th { font-family:var(--MONO); font-size:8px; letter-spacing:.12em; text-transform:uppercase; color:var(--muted); padding:10px 14px; text-align:left; border-bottom:1px solid var(--border); background:rgba(255,255,255,.02); white-space:nowrap; }
        .ud-table td { padding:10px 14px; border-bottom:1px solid rgba(255,255,255,.04); vertical-align:top; color:var(--fg2); }
        .ud-table tr:last-child td { border-bottom:none; }
        .ud-table tr:hover td { background:rgba(255,255,255,.02); }
        .ud-progress-bar { width:80px; height:4px; background:rgba(255,255,255,.08); border-radius:2px; margin-bottom:3px; overflow:hidden; }
        .ud-progress-fill { height:100%; background:var(--gold2); border-radius:2px; }
        .ud-pos { color:#22c55e; font-family:var(--MONO); font-size:12px; }
        .ud-neg { color:#f87171; font-family:var(--MONO); font-size:12px; }
        .ud-chat { display:flex; flex-direction:column; gap:8px; max-height:500px; overflow-y:auto; border:1px solid var(--border); border-radius:8px; padding:12px; }
        .ud-msg { padding:10px 14px; border-radius:8px; max-width:80%; }
        .ud-msg--user { background:rgba(196,150,58,.08); border:1px solid rgba(196,150,58,.15); align-self:flex-end; }
        .ud-msg--assistant, .ud-msg--elise { background:rgba(255,255,255,.03); border:1px solid var(--border); align-self:flex-start; }
        .ud-msg-role { font-family:var(--MONO); font-size:8px; letter-spacing:.1em; color:var(--muted); text-transform:uppercase; margin-bottom:4px; }
        .ud-msg-content { font-size:12px; color:var(--fg2); line-height:1.5; }
        .ud-msg-date { font-size:9px; color:var(--muted); margin-top:4px; font-family:var(--MONO); }
        @media(max-width:900px){ .ud-grid{grid-template-columns:1fr} }
      `}</style>
    </>
  )
}

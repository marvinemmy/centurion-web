import { eliseAdmin } from '@/lib/elise-admin'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Élise — AI Conversations' }
export const dynamic = 'force-dynamic'

interface ConvStats { total_conversations: number; total_messages: number; last_activity: string }
interface ConvMsg { session_id: string; role: string; content: string; metadata: string; created_at: string }
interface TrainingResp { stats: ConvStats; recent_conversations: ConvMsg[] }

function fmt(d: string) {
  if (!d) return '—'
  return new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' })
}

function truncate(s: string, n = 200) {
  if (!s) return '—'
  return s.length > n ? s.slice(0, n) + '…' : s
}

export default async function EliseAIPage() {
  let data: TrainingResp = { stats: { total_conversations: 0, total_messages: 0, last_activity: '' }, recent_conversations: [] }
  let error: string | null = null
  try { data = await eliseAdmin<TrainingResp>('elise/training?limit=300') } catch (e) { error = String(e) }

  // Grouper par session
  const sessions: Record<string, ConvMsg[]> = {}
  data.recent_conversations.forEach(m => {
    if (!sessions[m.session_id]) sessions[m.session_id] = []
    sessions[m.session_id].push(m)
  })
  const sessionIds = Object.keys(sessions)

  const roleCount: Record<string, number> = {}
  data.recent_conversations.forEach(m => { roleCount[m.role] = (roleCount[m.role] ?? 0) + 1 })

  return (
    <>
      <div className="ea-head">
        <Link href="/admin/elise" className="ea-back">← Command Center</Link>
        <h1 className="ea-title">Élise AI</h1>
        <p className="ea-sub">Conversations · messages · dernière activité : {fmt(data.stats.last_activity)}</p>
      </div>

      {error && <div className="ea-error">{error}</div>}

      <div className="ea-kpis">
        {[
          { l: 'Conversations totales', v: data.stats.total_conversations.toLocaleString() },
          { l: 'Messages totaux', v: data.stats.total_messages.toLocaleString() },
          { l: 'Sessions affichées', v: sessionIds.length },
          { l: 'Msgs affichés', v: data.recent_conversations.length },
        ].map((k, i) => (
          <div key={i} className="glass-card ea-kpi">
            <div className="ea-kpi-val">{k.v}</div>
            <div className="ea-kpi-label">{k.l}</div>
          </div>
        ))}
      </div>

      <div className="ea-role-dist glass-card">
        <div className="ea-card-title">Répartition des rôles</div>
        <div className="ea-role-row">
          {Object.entries(roleCount).map(([role, n]) => (
            <div key={role} className="ea-role-item">
              <div className="ea-role-name">{role}</div>
              <div className="ea-role-num">{n.toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="ea-sessions">
        {sessionIds.map(sid => {
          const msgs = sessions[sid].sort((a, b) => a.created_at.localeCompare(b.created_at))
          const first = msgs[0]
          const last = msgs[msgs.length - 1]
          return (
            <div key={sid} className="ea-session glass-card">
              <div className="ea-session-head">
                <span className="ea-session-id">{sid.slice(0, 20)}…</span>
                <span className="ea-session-meta">{msgs.length} messages · {fmt(first?.created_at)} → {fmt(last?.created_at)}</span>
              </div>
              <div className="ea-chat">
                {msgs.map((m, i) => (
                  <div key={i} className={`ea-msg ea-msg--${m.role}`}>
                    <div className="ea-msg-role">{m.role}</div>
                    <div className="ea-msg-content">{truncate(m.content)}</div>
                    <div className="ea-msg-date">{fmt(m.created_at)}</div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
        {!sessionIds.length && !error && <div className="ea-empty">Aucune conversation enregistrée.</div>}
      </div>

      <style>{`
        .ea-head { margin-bottom:32px; }
        .ea-back { font-family:var(--MONO); font-size:10px; letter-spacing:.12em; color:var(--muted); text-decoration:none; display:block; margin-bottom:8px; }
        .ea-back:hover { color:var(--gold2); }
        .ea-title { font-family:var(--H); font-size:clamp(24px,3vw,36px); font-weight:900; letter-spacing:-.04em; margin:0 0 4px; }
        .ea-sub { font-size:13px; color:var(--muted); }
        .ea-error { background:rgba(239,68,68,.08); border:1px solid rgba(239,68,68,.25); color:#f87171; padding:12px 16px; border-radius:8px; font-size:13px; margin-bottom:16px; }
        .ea-kpis { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:20px; }
        .ea-kpi { padding:20px; }
        .ea-kpi-val { font-family:var(--MONO); font-size:26px; letter-spacing:-.04em; color:var(--fg); margin-bottom:4px; }
        .ea-kpi-label { font-family:var(--H); font-size:11px; color:var(--muted); }
        .ea-role-dist { padding:16px 20px; margin-bottom:28px; }
        .ea-card-title { font-family:var(--MONO); font-size:9px; letter-spacing:.15em; text-transform:uppercase; color:var(--muted); margin-bottom:12px; }
        .ea-role-row { display:flex; gap:24px; }
        .ea-role-item { display:flex; flex-direction:column; gap:2px; }
        .ea-role-name { font-family:var(--MONO); font-size:9px; letter-spacing:.1em; color:var(--muted); text-transform:uppercase; }
        .ea-role-num { font-family:var(--MONO); font-size:20px; color:var(--gold2); }
        .ea-sessions { display:flex; flex-direction:column; gap:16px; }
        .ea-session { padding:16px 20px; }
        .ea-session-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; flex-wrap:wrap; gap:8px; }
        .ea-session-id { font-family:var(--MONO); font-size:10px; color:var(--gold2); }
        .ea-session-meta { font-family:var(--MONO); font-size:9px; color:var(--muted); }
        .ea-chat { display:flex; flex-direction:column; gap:6px; }
        .ea-msg { padding:8px 12px; border-radius:6px; max-width:85%; }
        .ea-msg--user { background:rgba(196,150,58,.07); border:1px solid rgba(196,150,58,.15); align-self:flex-end; }
        .ea-msg--assistant, .ea-msg--elise { background:rgba(255,255,255,.03); border:1px solid var(--border); align-self:flex-start; }
        .ea-msg--system { background:rgba(99,102,241,.06); border:1px solid rgba(99,102,241,.2); align-self:center; max-width:60%; }
        .ea-msg-role { font-family:var(--MONO); font-size:8px; letter-spacing:.1em; color:var(--muted); text-transform:uppercase; margin-bottom:3px; }
        .ea-msg-content { font-size:12px; color:var(--fg2); line-height:1.5; white-space:pre-wrap; word-break:break-word; }
        .ea-msg-date { font-size:9px; color:var(--muted); margin-top:4px; font-family:var(--MONO); }
        .ea-empty { text-align:center; padding:60px; color:var(--muted); font-size:13px; }
        @media(max-width:800px){ .ea-kpis{grid-template-columns:repeat(2,1fr)} }
      `}</style>
    </>
  )
}

import { eliseAdmin } from '@/lib/elise-admin'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Élise — Activity' }
export const dynamic = 'force-dynamic'

interface Activity {
  daily_active_users: { day: string; dau: number }[]
  daily_lessons: { day: string; completions: number }[]
  daily_p2p: { day: string; nodes: number; minutes: number }[]
  new_users: { day: string; registrations: number }[]
}

function Sparkline({ data, max }: { data: number[]; max: number }) {
  const h = 32
  const w = 120
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w
    const y = max > 0 ? h - (v / max) * h : h
    return `${x},${y}`
  }).join(' ')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
      <polyline points={pts} fill="none" stroke="rgba(196,150,58,0.7)" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

export default async function ActivityPage() {
  let data: Activity | null = null
  let error: string | null = null
  try { data = await eliseAdmin<Activity>('activity') } catch (e) { error = String(e) }

  const dau = data?.daily_active_users ?? []
  const lessons = data?.daily_lessons ?? []
  const p2p = data?.daily_p2p ?? []
  const newUsers = data?.new_users ?? []

  const maxDau = Math.max(...dau.map(d => d.dau), 1)
  const maxLessons = Math.max(...lessons.map(d => d.completions), 1)
  const maxP2P = Math.max(...p2p.map(d => d.nodes), 1)
  const maxNew = Math.max(...newUsers.map(d => d.registrations), 1)

  const totalDau = dau.reduce((a, d) => a + d.dau, 0)
  const totalLessons = lessons.reduce((a, d) => a + d.completions, 0)
  const totalP2PMin = p2p.reduce((a, d) => a + d.minutes, 0)
  const totalNew = newUsers.reduce((a, d) => a + d.registrations, 0)

  const allDays = [...new Set([...dau, ...lessons, ...p2p, ...newUsers].map(d => d.day))].sort().reverse()

  const dauMap = Object.fromEntries(dau.map(d => [d.day, d.dau]))
  const lessonMap = Object.fromEntries(lessons.map(d => [d.day, d.completions]))
  const p2pMap = Object.fromEntries(p2p.map(d => [d.day, { nodes: d.nodes, minutes: d.minutes }]))
  const newMap = Object.fromEntries(newUsers.map(d => [d.day, d.registrations]))

  function fmtDay(d: string) {
    return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
  }

  return (
    <>
      <div className="ac-head">
        <Link href="/admin/elise" className="ac-back">← Command Center</Link>
        <h1 className="ac-title">Activité — 30 jours</h1>
        <p className="ac-sub">DAU · leçons · P2P · inscriptions</p>
      </div>

      {error && <div className="ac-error">{error}</div>}

      <div className="ac-kpis">
        <div className="glass-card ac-kpi">
          <div className="ac-spark"><Sparkline data={[...dau].reverse().map(d => d.dau)} max={maxDau} /></div>
          <div className="ac-kpi-val">{totalDau.toLocaleString()}</div>
          <div className="ac-kpi-label">Sessions uniques (30j)</div>
          <div className="ac-kpi-sub">Peak : {maxDau} / jour</div>
        </div>
        <div className="glass-card ac-kpi">
          <div className="ac-spark"><Sparkline data={[...lessons].reverse().map(d => d.completions)} max={maxLessons} /></div>
          <div className="ac-kpi-val">{totalLessons.toLocaleString()}</div>
          <div className="ac-kpi-label">Leçons complétées (30j)</div>
          <div className="ac-kpi-sub">Peak : {maxLessons} / jour</div>
        </div>
        <div className="glass-card ac-kpi">
          <div className="ac-spark"><Sparkline data={[...p2p].reverse().map(d => d.nodes)} max={maxP2P} /></div>
          <div className="ac-kpi-val">{Math.round(totalP2PMin / 60).toLocaleString()}h</div>
          <div className="ac-kpi-label">Minutes P2P (30j)</div>
          <div className="ac-kpi-sub">Peak nœuds : {maxP2P} / jour</div>
        </div>
        <div className="glass-card ac-kpi">
          <div className="ac-spark"><Sparkline data={[...newUsers].reverse().map(d => d.registrations)} max={maxNew} /></div>
          <div className="ac-kpi-val">{totalNew.toLocaleString()}</div>
          <div className="ac-kpi-label">Nouvelles inscriptions (30j)</div>
          <div className="ac-kpi-sub">Peak : {maxNew} / jour</div>
        </div>
      </div>

      <div className="ac-table-wrap">
        <table className="ac-table">
          <thead>
            <tr><th>Jour</th><th>DAU</th><th>Leçons</th><th>Nœuds P2P</th><th>Min P2P</th><th>Inscriptions</th></tr>
          </thead>
          <tbody>
            {allDays.map(day => (
              <tr key={day}>
                <td className="ac-day">{fmtDay(day)}</td>
                <td className="ac-num">{dauMap[day] ?? '—'}</td>
                <td className="ac-num">{lessonMap[day] ?? '—'}</td>
                <td className="ac-num">{p2pMap[day]?.nodes ?? '—'}</td>
                <td className="ac-num">{p2pMap[day]?.minutes ?? '—'}</td>
                <td className="ac-num">{newMap[day] ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <style>{`
        .ac-head { margin-bottom:32px; }
        .ac-back { font-family:var(--MONO); font-size:10px; letter-spacing:.12em; color:var(--muted); text-decoration:none; display:block; margin-bottom:8px; }
        .ac-back:hover { color:var(--gold2); }
        .ac-title { font-family:var(--H); font-size:clamp(24px,3vw,36px); font-weight:900; letter-spacing:-.04em; margin:0 0 4px; }
        .ac-sub { font-size:13px; color:var(--muted); }
        .ac-error { background:rgba(239,68,68,.08); border:1px solid rgba(239,68,68,.25); color:#f87171; padding:12px 16px; border-radius:8px; font-size:13px; margin-bottom:16px; }
        .ac-kpis { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:32px; }
        .ac-kpi { padding:16px 20px; }
        .ac-spark { margin-bottom:12px; }
        .ac-kpi-val { font-family:var(--MONO); font-size:26px; letter-spacing:-.04em; color:var(--fg); margin-bottom:4px; }
        .ac-kpi-label { font-family:var(--H); font-size:11px; color:var(--fg2); margin-bottom:2px; }
        .ac-kpi-sub { font-size:10px; color:var(--muted); }
        .ac-table-wrap { overflow-x:auto; border:1px solid var(--border); border-radius:8px; }
        .ac-table { width:100%; border-collapse:collapse; font-size:12px; }
        .ac-table th { font-family:var(--MONO); font-size:8px; letter-spacing:.12em; text-transform:uppercase; color:var(--muted); padding:10px 16px; text-align:left; border-bottom:1px solid var(--border); background:rgba(255,255,255,.02); }
        .ac-table td { padding:10px 16px; border-bottom:1px solid rgba(255,255,255,.04); }
        .ac-table tr:last-child td { border-bottom:none; }
        .ac-table tr:hover td { background:rgba(255,255,255,.02); }
        .ac-day { font-family:var(--MONO); font-size:11px; color:var(--muted); }
        .ac-num { font-family:var(--MONO); font-size:13px; color:var(--fg2); }
        @media(max-width:900px){ .ac-kpis{grid-template-columns:repeat(2,1fr)} }
      `}</style>
    </>
  )
}

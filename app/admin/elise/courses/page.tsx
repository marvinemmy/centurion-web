import { eliseAdmin } from '@/lib/elise-admin'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Élise — Courses Stats' }
export const dynamic = 'force-dynamic'

interface Course {
  id: string; slug: string; title: string; category: string; level: string
  credit_cost: number; thumbnail_url: string; thumbnail_color: string
  learners: number; total_completions: number
  avg_rating: number; rating_count: number; student_count: number
}

function Stars({ rating }: { rating: number }) {
  if (!rating) return <span style={{ color: 'var(--muted)' }}>—</span>
  const full = Math.floor(rating)
  const half = rating - full >= 0.5
  return (
    <span style={{ color: 'var(--gold2)', fontSize: 11 }}>
      {'★'.repeat(full)}{half ? '½' : ''}{'☆'.repeat(5 - full - (half ? 1 : 0))}
      <span style={{ color: 'var(--muted)', marginLeft: 4 }}>{rating.toFixed(1)}</span>
    </span>
  )
}

export default async function CoursesStatsPage() {
  let courses: Course[] = []
  let error: string | null = null
  try { courses = await eliseAdmin<Course[]>('courses/stats') } catch (e) { error = String(e) }

  const totalLearners = courses.reduce((a, c) => a + (c.learners || 0), 0)
  const totalCompletions = courses.reduce((a, c) => a + (c.total_completions || 0), 0)
  const avgRating = courses.length
    ? (courses.reduce((a, c) => a + (c.avg_rating || 0), 0) / courses.filter(c => c.avg_rating).length || 0)
    : 0

  return (
    <>
      <div className="cs-head">
        <Link href="/admin/elise" className="cs-back">← Command Center</Link>
        <h1 className="cs-title">Courses Stats</h1>
        <p className="cs-sub">{courses.length} cours publiés · {totalLearners.toLocaleString()} apprenants · {totalCompletions.toLocaleString()} leçons complétées</p>
      </div>

      {error && <div className="cs-error">{error}</div>}

      <div className="cs-kpis">
        {[
          { l: 'Cours publiés', v: courses.length },
          { l: 'Apprenants total', v: totalLearners.toLocaleString() },
          { l: 'Leçons complétées', v: totalCompletions.toLocaleString() },
          { l: 'Note moyenne', v: avgRating ? avgRating.toFixed(2) + ' ★' : '—' },
        ].map((k, i) => (
          <div key={i} className="glass-card cs-kpi">
            <div className="cs-kpi-val">{k.v}</div>
            <div className="cs-kpi-label">{k.l}</div>
          </div>
        ))}
      </div>

      <div className="cs-table-wrap">
        <table className="cs-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Cours</th>
              <th>Catégorie</th>
              <th>Niveau</th>
              <th>Coût crédits</th>
              <th>Apprenants</th>
              <th>Leçons complétées</th>
              <th>Note</th>
              <th>Avis</th>
              <th>Étudiants</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c, i) => (
              <tr key={c.id}>
                <td className="cs-rank">{i + 1}</td>
                <td>
                  <div className="cs-course-title">{c.title}</div>
                  <div className="cs-slug">{c.slug}</div>
                </td>
                <td><span className="cs-tag">{c.category}</span></td>
                <td><span className="cs-tag">{c.level || '—'}</span></td>
                <td className="cs-num">{c.credit_cost || 0}</td>
                <td className="cs-num cs-highlight">{(c.learners || 0).toLocaleString()}</td>
                <td className="cs-num">{(c.total_completions || 0).toLocaleString()}</td>
                <td><Stars rating={c.avg_rating} /></td>
                <td className="cs-num">{c.rating_count || 0}</td>
                <td className="cs-num">{c.student_count || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!courses.length && !error && <div className="cs-empty">Aucun cours.</div>}
      </div>

      <style>{`
        .cs-head { margin-bottom:32px; }
        .cs-back { font-family:var(--MONO); font-size:10px; letter-spacing:.12em; color:var(--muted); text-decoration:none; display:block; margin-bottom:8px; }
        .cs-back:hover { color:var(--gold2); }
        .cs-title { font-family:var(--H); font-size:clamp(24px,3vw,36px); font-weight:900; letter-spacing:-.04em; margin:0 0 4px; }
        .cs-sub { font-size:13px; color:var(--muted); }
        .cs-error { background:rgba(239,68,68,.08); border:1px solid rgba(239,68,68,.25); color:#f87171; padding:12px 16px; border-radius:8px; font-size:13px; margin-bottom:16px; }
        .cs-kpis { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:28px; }
        .cs-kpi { padding:20px; }
        .cs-kpi-val { font-family:var(--MONO); font-size:26px; letter-spacing:-.04em; color:var(--fg); margin-bottom:4px; }
        .cs-kpi-label { font-family:var(--H); font-size:11px; color:var(--muted); }
        .cs-table-wrap { overflow-x:auto; border:1px solid var(--border); border-radius:8px; }
        .cs-table { width:100%; border-collapse:collapse; font-size:12px; }
        .cs-table th { font-family:var(--MONO); font-size:8px; letter-spacing:.12em; text-transform:uppercase; color:var(--muted); padding:10px 14px; text-align:left; border-bottom:1px solid var(--border); background:rgba(255,255,255,.02); white-space:nowrap; }
        .cs-table td { padding:11px 14px; border-bottom:1px solid rgba(255,255,255,.04); vertical-align:middle; }
        .cs-table tr:last-child td { border-bottom:none; }
        .cs-table tr:hover td { background:rgba(255,255,255,.02); }
        .cs-rank { font-family:var(--MONO); font-size:11px; color:var(--muted); width:32px; }
        .cs-course-title { font-size:13px; color:var(--fg); font-weight:500; margin-bottom:2px; }
        .cs-slug { font-family:var(--MONO); font-size:9px; color:var(--muted); }
        .cs-tag { font-family:var(--MONO); font-size:9px; padding:2px 8px; border-radius:100px; border:1px solid var(--border); color:var(--muted); white-space:nowrap; }
        .cs-num { font-family:var(--MONO); font-size:13px; color:var(--fg2); }
        .cs-highlight { color:var(--gold2) !important; }
        .cs-empty { text-align:center; padding:60px; color:var(--muted); font-size:13px; }
        @media(max-width:800px){ .cs-kpis{grid-template-columns:repeat(2,1fr)} }
      `}</style>
    </>
  )
}

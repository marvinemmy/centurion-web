import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getCourseListCached } from '@/lib/lms'

export const metadata: Metadata = { title: 'My Courses — Marcus Vance' }
export const dynamic = 'force-dynamic'

export default async function DashboardCoursesPage() {
  let progressMap: Record<string, { pct: number; completed: boolean }> = {}

  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data: rows } = await supabase
        .from('course_progress')
        .select('course_slug, progress_pct, completed')
        .eq('user_id', user.id)

      for (const r of (rows ?? [])) {
        progressMap[r.course_slug] = { pct: r.progress_pct ?? 0, completed: r.completed ?? false }
      }
    }
  } catch {}

  const allCourses = await getCourseListCached()
  const started   = allCourses.filter(c => progressMap[c.slug] && !progressMap[c.slug].completed)
  const completed = allCourses.filter(c => progressMap[c.slug]?.completed)
  const available = allCourses.filter(c => !progressMap[c.slug])

  return (
    <div className="db-page">
      <div className="db-page-header">
        <div>
          <h1 className="db-page-title">Courses</h1>
          <p className="db-page-sub">
            {started.length} in progress · {completed.length} completed · {available.length} available
          </p>
        </div>
        <Link href="/download" className="db-btn">Browse catalog →</Link>
      </div>

      {started.length > 0 && (
        <section className="dbc-section">
          <h2 className="dbc-section-title">In Progress</h2>
          <div className="dbc-grid">
            {started.map(c => (
              <CourseCard
                key={c.slug}
                slug={c.slug}
                title={c.title}
                thumbnail={c.thumbnail_url}
                category={c.category}
                pct={progressMap[c.slug]?.pct ?? 0}
                completed={false}
              />
            ))}
          </div>
        </section>
      )}

      {completed.length > 0 && (
        <section className="dbc-section">
          <h2 className="dbc-section-title">Completed</h2>
          <div className="dbc-grid">
            {completed.map(c => (
              <CourseCard
                key={c.slug}
                slug={c.slug}
                title={c.title}
                thumbnail={c.thumbnail_url}
                category={c.category}
                pct={100}
                completed
              />
            ))}
          </div>
        </section>
      )}

      {available.length > 0 && (
        <section className="dbc-section">
          <h2 className="dbc-section-title">All Courses</h2>
          <div className="dbc-grid">
            {available.map(c => (
              <CourseCard
                key={c.slug}
                slug={c.slug}
                title={c.title}
                thumbnail={c.thumbnail_url}
                category={c.category}
                pct={0}
                completed={false}
              />
            ))}
          </div>
        </section>
      )}

      {allCourses.length === 0 && (
        <div className="dbc-empty glass-card">
          <span style={{ fontSize: 28, color: 'var(--border2)' }}>▦</span>
          <p>No courses available yet. Check back soon.</p>
        </div>
      )}

      <style>{`
        .db-page { padding: 40px 48px; max-width: 1200px; }
        .db-page-header {
          display: flex; align-items: flex-end;
          justify-content: space-between; margin-bottom: 36px; gap: 24px; flex-wrap: wrap;
        }
        .db-page-title {
          font-family: var(--H); font-size: clamp(24px, 3vw, 36px);
          font-weight: 900; letter-spacing: -.04em; margin-bottom: 4px;
        }
        .db-page-sub { font-size: 13px; color: var(--muted); }
        .db-btn {
          font-family: var(--MONO); font-size: 9px; letter-spacing: .1em;
          color: var(--muted); text-decoration: none;
          border: 1px solid var(--border); padding: 8px 16px;
          border-radius: 100px; transition: color .2s, border-color .2s; white-space: nowrap;
        }
        .db-btn:hover { color: var(--gold2); border-color: rgba(196,150,58,.4); }
        .dbc-section { margin-bottom: 40px; }
        .dbc-section-title {
          font-family: var(--MONO); font-size: 9px; letter-spacing: .15em;
          text-transform: uppercase; color: var(--muted); margin-bottom: 16px;
        }
        .dbc-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 16px;
        }
        .dbc-card {
          border: 1px solid var(--border); border-radius: 12px;
          overflow: hidden; background: var(--bg2);
          text-decoration: none; transition: border-color .2s, transform .15s;
        }
        .dbc-card:hover { border-color: rgba(196,150,58,.3); transform: translateY(-2px); }
        .dbc-thumb {
          width: 100%; aspect-ratio: 16/9;
          background: var(--glass); overflow: hidden;
          display: flex; align-items: center; justify-content: center;
          font-size: 28px; color: var(--border2);
        }
        .dbc-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .dbc-body { padding: 16px; }
        .dbc-cat { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--gold2); margin-bottom: 6px; text-transform: uppercase; }
        .dbc-title { font-family: var(--H); font-size: 14px; font-weight: 700; letter-spacing: -.02em; margin-bottom: 10px; color: var(--fg); }
        .dbc-bar-wrap { height: 3px; background: var(--border); border-radius: 2px; overflow: hidden; }
        .dbc-bar { height: 100%; border-radius: 2px; background: var(--gold2); transition: width .4s; }
        .dbc-pct { font-family: var(--MONO); font-size: 9px; color: var(--muted); margin-top: 6px; letter-spacing: .06em; }
        .dbc-done { font-family: var(--MONO); font-size: 9px; color: #4ade80; margin-top: 6px; letter-spacing: .06em; }
        .dbc-empty {
          padding: 64px 32px; text-align: center;
          display: flex; flex-direction: column; align-items: center; gap: 12px;
        }
        .dbc-empty p { font-size: 14px; color: var(--muted); margin: 0; }
        @media (max-width: 900px) { .db-page { padding: 24px 20px; } }
        @media (max-width: 600px) { .dbc-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  )
}

function CourseCard({ slug, title, thumbnail, category, pct, completed }: {
  slug: string; title: string; thumbnail: string | null
  category: string; pct: number; completed: boolean
}) {
  return (
    <Link href={`/courses/${slug}`} className="dbc-card">
      <div className="dbc-thumb">
        {thumbnail
          ? <img src={thumbnail} alt={title} />
          : '▦'
        }
      </div>
      <div className="dbc-body">
        <div className="dbc-cat">{category}</div>
        <div className="dbc-title">{title}</div>
        {completed ? (
          <div className="dbc-done">✓ Completed</div>
        ) : pct > 0 ? (
          <>
            <div className="dbc-bar-wrap"><div className="dbc-bar" style={{ width: `${pct}%` }} /></div>
            <div className="dbc-pct">{pct}% complete</div>
          </>
        ) : (
          <div className="dbc-pct">Not started</div>
        )}
      </div>
    </Link>
  )
}

import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Courses — Marcus Vance' }

export default async function MyCourses() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [enrollRes, profileRes, courseProgressRes, favoritesRes] = await Promise.all([
    supabase.from('enrollments').select('*').eq('user_id', user!.id).order('created_at', { ascending: false }),
    supabase.from('profiles').select('plan').eq('id', user!.id).single(),
    supabase.from('course_progress').select('course_slug, progress_percent, completed').eq('user_id', user!.id),
    supabase.from('course_favorites').select('course_slug').eq('user_id', user!.id),
  ])

  const enrollments = enrollRes.data || []
  const plan = profileRes.data?.plan || 'free'
  const favorites = new Set((favoritesRes.data || []).map((f: { course_slug: string }) => f.course_slug))

  // Progress from course_progress table
  const progressMap = new Map<string, { pct: number; done: boolean }>()
  for (const p of (courseProgressRes.data || [])) {
    progressMap.set(p.course_slug, { pct: p.progress_percent ?? 0, done: p.completed ?? false })
  }

  // Fetch titles from courses_cache for enrollments missing course_title
  const slugsMissingTitle = enrollments
    .filter((e: { course_slug: string; course_title?: string }) => !e.course_title)
    .map((e: { course_slug: string }) => e.course_slug)
  const titleMap = new Map<string, string>()
  if (slugsMissingTitle.length > 0) {
    const { data: cached } = await supabase
      .from('courses_cache')
      .select('slug, title')
      .in('slug', slugsMissingTitle)
    for (const c of (cached || [])) titleMap.set(c.slug, c.title)
  }

  return (
    <>
      <div className="db-page-head">
        <div>
          <h1 className="db-page-title">Courses</h1>
          <p className="db-page-sub">{enrollments.length} course{enrollments.length !== 1 ? 's' : ''} enrolled</p>
        </div>
        <Link href="/courses" className="btn-outline" style={{ fontSize: 13, padding: '11px 20px' }}>Browse catalogue →</Link>
      </div>

      {plan === 'free' && (
        <div className="db-upgrade-banner glass-card">
          <div>
            <h3>Unlock your courses</h3>
            <p>Choose a plan to get instant access to premium courses.</p>
          </div>
          <Link href="/pricing" className="btn-gold" style={{ fontSize: 13, padding: '11px 24px', flexShrink: 0 }}>See plans →</Link>
        </div>
      )}

      {favorites.size > 0 && (
        <div className="db-section" style={{ marginBottom: 40 }}>
          <div className="db-section-head">
            <h2>Saved courses</h2>
            <span className="cat-num" style={{ fontSize: 11, color: 'var(--muted)' }}>{favorites.size} saved</span>
          </div>
          <div className="mc-grid">
            {enrollments
              .filter((e: { course_slug: string }) => favorites.has(e.course_slug))
              .map((e: { course_slug: string; course_title?: string; created_at: string }) => {
                const prog = progressMap.get(e.course_slug)
                const pct = prog?.pct ?? 0
                const done = prog?.done ?? false
                const title = e.course_title || titleMap.get(e.course_slug) || e.course_slug
                return (
                  <Link key={e.course_slug} href={`/courses/${e.course_slug}`} className="mc-card glass-card mc-fav">
                    <div className="mc-progress-bar"><div className="mc-progress-fill" style={{ width: `${pct}%` }} /></div>
                    <div className="mc-body">
                      <div className="mc-status">
                        <span className={`mc-badge ${done ? 'done' : pct > 0 ? 'progress' : 'new'}`}>
                          {done ? 'Completed' : pct > 0 ? 'In progress' : 'Not started'}
                        </span>
                        <span className="mc-fav-star">★</span>
                      </div>
                      <h3 className="mc-title">{title}</h3>
                      <div className="mc-enrolled cat-num">{pct}% complete</div>
                    </div>
                    <div className="mc-footer"><span className="mc-cta cat-num">CONTINUE →</span></div>
                  </Link>
                )
              })}
          </div>
        </div>
      )}

      {enrollments.length === 0 ? (
        <div className="db-empty glass-card">
          <div className="db-empty-icon">▦</div>
          <h3>No courses yet</h3>
          <p>Your enrolled courses will appear here after you start a lesson.</p>
          <Link href="/courses" className="btn-gold" style={{ fontSize: 14, marginTop: 8 }}>Explore courses →</Link>
        </div>
      ) : (
        <>
          <div className="db-section-head" style={{ marginBottom: 20 }}>
            <h2>All courses</h2>
          </div>
          <div className="mc-grid">
            {enrollments.map((e: { course_slug: string; course_title?: string; created_at: string }) => {
              const prog = progressMap.get(e.course_slug)
              const pct = prog?.pct ?? 0
              const done = prog?.done ?? false
              const title = e.course_title || titleMap.get(e.course_slug) || e.course_slug
              return (
                <Link key={e.course_slug} href={`/courses/${e.course_slug}`} className="mc-card glass-card">
                  <div className="mc-progress-bar">
                    <div className="mc-progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="mc-body">
                    <div className="mc-status">
                      <span className={`mc-badge ${done ? 'done' : pct > 0 ? 'progress' : 'new'}`}>
                        {done ? 'Completed' : pct > 0 ? 'In progress' : 'Not started'}
                      </span>
                      <span className="mc-pct cat-num">{pct}%</span>
                    </div>
                    <h3 className="mc-title">{title}</h3>
                    <div className="mc-enrolled cat-num">Enrolled {new Date(e.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</div>
                  </div>
                  <div className="mc-footer">
                    <span className="mc-cta cat-num">CONTINUE →</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </>
      )}

      <style>{`
        .db-page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 40px; flex-wrap: wrap; }
        .db-page-title { font-family: var(--H); font-size: clamp(28px,4vw,44px); font-weight: 900; letter-spacing: -.04em; margin: 0 0 6px; }
        .db-page-sub { font-size: 14px; color: var(--muted); margin: 0; }
        .db-upgrade-banner { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 24px 28px; margin-bottom: 32px; border-color: rgba(196,150,58,.2); flex-wrap: wrap; }
        .db-upgrade-banner h3 { font-family: var(--H); font-size: 16px; font-weight: 800; margin: 0 0 4px; }
        .db-upgrade-banner p { font-size: 13px; color: var(--muted); margin: 0; }
        .db-empty { padding: 60px 40px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px; }
        .db-empty-icon { font-size: 32px; color: var(--border2); }
        .db-empty h3 { font-family: var(--H); font-size: 20px; font-weight: 800; margin: 0; }
        .db-empty p { font-size: 14px; color: var(--muted); margin: 0; }
        .mc-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .mc-card { text-decoration: none; display: flex; flex-direction: column; overflow: hidden; transition: border-color .2s; }
        .mc-card:hover { border-color: rgba(196,150,58,.25); }
        .mc-progress-bar { height: 3px; background: var(--border); flex-shrink: 0; }
        .mc-progress-fill { height: 100%; background: linear-gradient(90deg,var(--gold),var(--gold2)); transition: width .5s; }
        .mc-body { padding: 20px; flex: 1; display: flex; flex-direction: column; gap: 10px; }
        .mc-status { display: flex; align-items: center; justify-content: space-between; }
        .mc-badge { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; padding: 3px 10px; border-radius: 100px; }
        .mc-badge.new { background: var(--glass2); color: var(--muted); }
        .mc-badge.progress { background: rgba(196,150,58,.08); color: var(--gold2); border: 1px solid rgba(196,150,58,.15); }
        .mc-badge.done { background: rgba(76,175,80,.08); color: #4caf50; border: 1px solid rgba(76,175,80,.2); }
        .mc-pct { font-size: 11px; color: var(--muted); }
        .mc-title { font-family: var(--H); font-size: 14px; font-weight: 700; color: var(--fg); line-height: 1.3; flex: 1; }
        .mc-enrolled { font-size: 10px; color: var(--dim); }
        .mc-footer { padding: 12px 20px; border-top: 1px solid var(--border); }
        .mc-cta { font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--gold2); }
        .mc-fav { border-color: rgba(196,150,58,.2); }
        .mc-fav-star { color: var(--gold2); font-size: 14px; }
        .db-section { margin-top: 0; }
        .db-section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
        .db-section-head h2 { font-family: var(--H); font-size: 18px; font-weight: 800; margin: 0; }
        @media (max-width: 1100px) { .mc-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 640px) { .mc-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  )
}

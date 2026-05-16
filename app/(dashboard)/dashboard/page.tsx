import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { Metadata } from 'next'
import AIAdvisor from '@/components/dashboard/AIAdvisor'

export const metadata: Metadata = { title: 'Dashboard — Marcus Vance' }

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [profileRes, enrollRes, courseProgressRes, ticketsRes] = await Promise.all([
    supabase.from('profiles').select('full_name, plan').eq('id', user!.id).single(),
    supabase.from('enrollments').select('*').eq('user_id', user!.id),
    supabase.from('course_progress').select('course_slug, progress_percent').eq('user_id', user!.id),
    supabase.from('tickets').select('id, status').eq('user_id', user!.id),
  ])

  const profile = profileRes.data
  const enrollments = enrollRes.data || []
  const tickets = ticketsRes.data || []
  const openTickets = tickets.filter(t => t.status === 'open' || t.status === 'in_progress').length

  // Build progress map from course_progress table
  const progressMap = new Map<string, number>()
  for (const p of (courseProgressRes.data || [])) {
    progressMap.set(p.course_slug, p.progress_percent ?? 0)
  }
  const lessonsCompleted = (courseProgressRes.data || []).filter(p => (p.progress_percent ?? 0) > 0).length

  // Fetch titles from courses_cache for any enrollment missing course_title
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

  const name = profile?.full_name?.split(' ')[0] || 'there'
  const plan = profile?.plan || 'free'

  const PLAN_FEATURES: Record<string, string> = {
    free:     'Upgrade to access courses',
    monthly:  'Full access — billed monthly',
    lifetime: 'Lifetime access — all courses forever',
  }

  return (
    <>
      <div className="db-page-head">
        <div>
          <h1 className="db-page-title">Hey, {name}.</h1>
          <p className="db-page-sub">Here's your learning overview.</p>
        </div>
        {plan === 'free' && (
          <Link href="/pricing" className="btn-gold" style={{ fontSize: 13, padding: '11px 24px' }}>
            Upgrade plan →
          </Link>
        )}
      </div>

      {plan !== 'free' && <AIAdvisor />}

      <div className="db-stats">
        {[
          { label: 'Enrolled courses',  value: enrollments.length,  sub: PLAN_FEATURES[plan] },
          { label: 'Courses started',   value: lessonsCompleted,    sub: 'In-progress courses' },
          { label: 'Open tickets',      value: openTickets,        sub: 'Support requests' },
          { label: 'Current plan',      value: plan.toUpperCase(), sub: 'Active membership' },
        ].map((s, i) => (
          <div key={i} className="db-stat-card glass-card">
            <div className="db-stat-val">{s.value}</div>
            <div className="db-stat-label">{s.label}</div>
            <div className="db-stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {enrollments.length === 0 ? (
        <div className="db-empty glass-card">
          <div className="db-empty-icon">▦</div>
          <h3>No courses yet</h3>
          <p>Browse our catalogue and start your first course today.</p>
          <Link href="/courses" className="btn-gold" style={{ fontSize: 14, marginTop: 8 }}>Browse courses →</Link>
        </div>
      ) : (
        <div className="db-section">
          <div className="db-section-head">
            <h2>Continue learning</h2>
            <Link href="/dashboard/courses" className="btn-text">View all →</Link>
          </div>
          <div className="db-course-grid">
            {enrollments.slice(0, 6).map((e: { course_slug: string; course_title?: string }) => {
              const pct = progressMap.get(e.course_slug) ?? 0
              const title = e.course_title || titleMap.get(e.course_slug) || e.course_slug
              return (
                <Link key={e.course_slug} href={`/courses/${e.course_slug}`} className="db-course-card glass-card">
                  <div className="db-cc-bar">
                    <div className="db-cc-progress" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="db-cc-body">
                    <div className="db-cc-title">{title}</div>
                    <div className="db-cc-pct cat-num">{pct > 0 ? `${pct}% complete` : 'Not started'}</div>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      <style>{`
        .db-page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 40px; flex-wrap: wrap; }
        .db-page-title { font-family: var(--H); font-size: clamp(28px, 4vw, 44px); font-weight: 900; letter-spacing: -.04em; margin: 0 0 6px; }
        .db-page-sub { font-size: 14px; color: var(--muted); margin: 0; }
        .db-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 48px; }
        .db-stat-card { padding: 24px; }
        .db-stat-val { font-family: var(--H); font-size: clamp(28px, 3vw, 40px); font-weight: 900; letter-spacing: -.04em; color: var(--gold2); margin-bottom: 4px; }
        .db-stat-label { font-family: var(--H); font-size: 13px; font-weight: 700; color: var(--fg); margin-bottom: 4px; }
        .db-stat-sub { font-size: 11px; color: var(--muted); }
        .db-empty { padding: 60px 40px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px; }
        .db-empty-icon { font-size: 32px; color: var(--border2); }
        .db-empty h3 { font-family: var(--H); font-size: 20px; font-weight: 800; margin: 0; }
        .db-empty p { font-size: 14px; color: var(--muted); margin: 0; }
        .db-section { margin-top: 8px; }
        .db-section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
        .db-section-head h2 { font-family: var(--H); font-size: 18px; font-weight: 800; margin: 0; }
        .db-course-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .db-course-card { text-decoration: none; overflow: hidden; transition: border-color .2s; }
        .db-course-card:hover { border-color: rgba(196,150,58,.3); }
        .db-cc-bar { height: 3px; background: var(--border); }
        .db-cc-progress { height: 100%; background: linear-gradient(90deg, var(--gold), var(--gold2)); transition: width .5s; }
        .db-cc-body { padding: 16px; }
        .db-cc-title { font-family: var(--H); font-size: 13px; font-weight: 700; color: var(--fg); margin-bottom: 6px; line-height: 1.3; }
        .db-cc-pct { font-size: 10px; color: var(--muted); }
        @media (max-width: 1100px) { .db-stats { grid-template-columns: repeat(2, 1fr); } .db-course-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 640px) { .db-stats { grid-template-columns: 1fr; } .db-course-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  )
}

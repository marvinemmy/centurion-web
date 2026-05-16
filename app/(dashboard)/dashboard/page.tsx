import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { Metadata } from 'next'
import AIAdvisor from '@/components/dashboard/AIAdvisor'
import OverviewProgressPanel, {
  type CourseProgress,
  type PodcastProgress,
} from '@/components/dashboard/OverviewProgressPanel'
import { getAllPodcastSeries } from '@/lib/podcasts'

export const metadata: Metadata = { title: 'Dashboard — Marcus Vance' }

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [profileRes, enrollRes, courseProgressRes, ticketsRes, podcastProgressRes] = await Promise.all([
    supabase.from('profiles').select('full_name, plan').eq('id', user!.id).single(),
    supabase.from('enrollments').select('course_slug, course_title').eq('user_id', user!.id),
    supabase.from('course_progress').select('course_slug, progress_percent, completed').eq('user_id', user!.id),
    supabase.from('tickets').select('id, status').eq('user_id', user!.id),
    supabase.from('podcast_episode_progress')
      .select('episode_slug, series_title, completed')
      .eq('user_id', user!.id),
  ])

  const profile     = profileRes.data
  const enrollments = enrollRes.data || []
  const tickets     = ticketsRes.data || []
  const openTickets = tickets.filter(t => t.status === 'open' || t.status === 'in_progress').length

  const plan      = profile?.plan || 'free'
  const hasAccess = plan === 'monthly' || plan === 'lifetime'
  const name      = profile?.full_name?.split(' ')[0] || 'there'

  // ── Course progress ─────────────────────────────────────────────
  const enrollmentTitleMap = new Map<string, string>()
  for (const e of enrollments) {
    if (e.course_title) enrollmentTitleMap.set(e.course_slug, e.course_title)
  }

  const slugsMissingTitle = enrollments
    .filter((e: { course_slug: string; course_title?: string }) => !e.course_title)
    .map((e: { course_slug: string }) => e.course_slug)
  if (slugsMissingTitle.length > 0) {
    const { data: cached } = await supabase
      .from('courses_cache').select('slug, title').in('slug', slugsMissingTitle)
    for (const c of (cached || [])) enrollmentTitleMap.set(c.slug, c.title)
  }

  const courseProgressRows = courseProgressRes.data || []
  const coursesInProgress: CourseProgress[] = []
  const coursesCompleted:  CourseProgress[] = []

  for (const row of courseProgressRows) {
    const pct   = row.progress_percent ?? 0
    const title = enrollmentTitleMap.get(row.course_slug) || row.course_slug
    const item: CourseProgress = {
      slug:         row.course_slug,
      title,
      progress_pct: pct,
      completed:    row.completed ?? false,
    }
    if (row.completed) coursesCompleted.push(item)
    else if (pct > 0)  coursesInProgress.push(item)
  }

  // Sort in-progress by progress descending
  coursesInProgress.sort((a, b) => b.progress_pct - a.progress_pct)

  // ── Podcast progress ─────────────────────────────────────────────
  const podcastsInProgress: PodcastProgress[] = []
  const podcastsCompleted:  PodcastProgress[]  = []

  if (hasAccess) {
    const allSeries      = await getAllPodcastSeries()
    const epProgressRows = podcastProgressRes.data || []

    // Build map: series_title → { listened: Set<slug>, completed: Set<slug> }
    const seriesListened  = new Map<string, Set<string>>()
    const seriesCompleted = new Map<string, Set<string>>()
    for (const row of epProgressRows) {
      if (!seriesListened.has(row.series_title))  seriesListened.set(row.series_title, new Set())
      if (!seriesCompleted.has(row.series_title)) seriesCompleted.set(row.series_title, new Set())
      seriesListened.get(row.series_title)!.add(row.episode_slug)
      if (row.completed) seriesCompleted.get(row.series_title)!.add(row.episode_slug)
    }

    for (const series of allSeries) {
      const listened  = seriesListened.get(series.series_title)?.size  ?? 0
      const completed = seriesCompleted.get(series.series_title)?.size ?? 0
      if (listened === 0) continue // never played

      const allDone = completed >= series.episode_count
      const item: PodcastProgress = {
        series_title:      series.series_title,
        slug_prefix:       series.slug_prefix,
        episodes_listened: listened,
        episodes_total:    series.episode_count,
        completed:         allDone,
      }
      if (allDone) podcastsCompleted.push(item)
      else         podcastsInProgress.push(item)
    }
  }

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
          <p className="db-page-sub">Here&apos;s your learning overview.</p>
        </div>
        {plan === 'free' && (
          <Link href="/pricing" className="btn-gold" style={{ fontSize: 13, padding: '11px 24px' }}>
            Upgrade plan →
          </Link>
        )}
      </div>

      {plan !== 'free' && <AIAdvisor />}

      {/* Legacy stat cards (enrolled + tickets + plan) */}
      <div className="db-stats-meta">
        {[
          { label: 'Enrolled courses', value: enrollments.length, sub: PLAN_FEATURES[plan] },
          { label: 'Open tickets',     value: openTickets,        sub: 'Support requests'  },
          { label: 'Current plan',     value: plan.toUpperCase(), sub: 'Active membership' },
        ].map((s, i) => (
          <div key={i} className="db-stat-card glass-card">
            <div className="db-stat-val">{s.value}</div>
            <div className="db-stat-label">{s.label}</div>
            <div className="db-stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Progress overview: courses + podcasts */}
      <OverviewProgressPanel
        coursesInProgress={coursesInProgress}
        coursesCompleted={coursesCompleted}
        podcastsInProgress={podcastsInProgress}
        podcastsCompleted={podcastsCompleted}
      />

      {/* Continue learning grid */}
      {enrollments.length > 0 && (
        <div className="db-section">
          <div className="db-section-head">
            <h2>Continue learning</h2>
            <Link href="/dashboard/courses" className="btn-text">View all →</Link>
          </div>
          <div className="db-course-grid">
            {enrollments.slice(0, 6).map((e: { course_slug: string; course_title?: string }) => {
              const row   = courseProgressRows.find(r => r.course_slug === e.course_slug)
              const pct   = row?.progress_percent ?? 0
              const title = e.course_title || enrollmentTitleMap.get(e.course_slug) || e.course_slug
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
        .db-stats-meta { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 36px; }
        .db-stat-card { padding: 24px; }
        .db-stat-val { font-family: var(--H); font-size: clamp(28px, 3vw, 40px); font-weight: 900; letter-spacing: -.04em; color: var(--gold2); margin-bottom: 4px; }
        .db-stat-label { font-family: var(--H); font-size: 13px; font-weight: 700; color: var(--fg); margin-bottom: 4px; }
        .db-stat-sub { font-size: 11px; color: var(--muted); }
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
        @media (max-width: 1100px) { .db-stats-meta { grid-template-columns: repeat(3, 1fr); } .db-course-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 640px) { .db-stats-meta { grid-template-columns: 1fr; } .db-course-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  )
}

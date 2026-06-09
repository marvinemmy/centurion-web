import Link from 'next/link'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import OverviewProgressPanel, {
  type CourseProgress,
  type PodcastProgress,
} from '@/components/dashboard/OverviewProgressPanel'

export const metadata: Metadata = { title: 'Dashboard — Marcus Vance' }
export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  let coursesInProgress: CourseProgress[] = []
  let coursesCompleted: CourseProgress[]  = []

  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const { data: courseRows } = await supabase
        .from('course_progress')
        .select('course_slug, course_title, progress_pct, completed')
        .eq('user_id', user.id)

      for (const r of (courseRows ?? [])) {
        const item = {
          slug: r.course_slug,
          title: r.course_title ?? r.course_slug,
          progress_pct: r.progress_pct ?? 0,
          completed: r.completed ?? false,
        }
        if (r.completed) coursesCompleted.push(item)
        else             coursesInProgress.push(item)
      }
    }
  } catch {
    // Supabase unavailable — show empty state
  }

  // Podcast progress is stored client-side (localStorage); nothing to fetch server-side.
  const podcastsInProgress: PodcastProgress[] = []
  const podcastsCompleted: PodcastProgress[]  = []

  return (
    <div className="db-page">
      <div className="db-page-header">
        <div>
          <h1 className="db-page-title">Overview</h1>
          <p className="db-page-sub">Your learning progress at a glance</p>
        </div>
        <div className="db-page-header-links">
          <Link href="/dashboard/courses"  className="db-shortcut">Courses →</Link>
          <Link href="/dashboard/podcasts" className="db-shortcut">Podcasts →</Link>
        </div>
      </div>

      <OverviewProgressPanel
        coursesInProgress={coursesInProgress}
        coursesCompleted={coursesCompleted}
        podcastsInProgress={podcastsInProgress}
        podcastsCompleted={podcastsCompleted}
      />

      <style>{`
        .db-page { padding: 40px 48px; max-width: 1200px; }
        .db-page-header {
          display: flex; align-items: flex-end;
          justify-content: space-between; margin-bottom: 36px; gap: 24px;
        }
        .db-page-title {
          font-family: var(--H);
          font-size: clamp(24px, 3vw, 36px);
          font-weight: 900; letter-spacing: -.04em; margin-bottom: 4px;
        }
        .db-page-sub { font-size: 13px; color: var(--muted); }
        .db-page-header-links { display: flex; gap: 12px; }
        .db-shortcut {
          font-family: var(--MONO); font-size: 9px; letter-spacing: .1em;
          color: var(--muted); text-decoration: none;
          border: 1px solid var(--border); padding: 6px 14px;
          border-radius: 100px; transition: color .2s, border-color .2s;
        }
        .db-shortcut:hover { color: var(--gold2); border-color: rgba(196,150,58,.4); }
        @media (max-width: 900px) { .db-page { padding: 24px 20px; } }
        @media (max-width: 600px) { .db-page-header { flex-direction: column; align-items: flex-start; } }
      `}</style>
    </div>
  )
}

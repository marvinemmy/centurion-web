import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { Metadata } from 'next'
import DashboardCoursesGrid, { type CourseItem } from '@/components/DashboardCoursesGrid'

export const metadata: Metadata = { title: 'Courses — Marcus Vance' }
export const dynamic = 'force-dynamic'

export default async function MyCourses() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [profileRes, coursesRes, progressRes, favoritesRes] = await Promise.all([
    supabase.from('profiles').select('plan').eq('id', user!.id).single(),
    supabase.from('courses').select('slug, title, excerpt, category, thumbnail_url').eq('is_published', true).order('sort_order'),
    supabase.from('course_progress').select('course_slug, progress_percent, completed').eq('user_id', user!.id),
    supabase.from('course_favorites').select('course_slug').eq('user_id', user!.id).then(
      r => r,
      () => ({ data: [] as { course_slug: string }[] | null, error: null })
    ),
  ])

  const plan = profileRes.data?.plan || 'free'
  const hasAccess = plan === 'monthly' || plan === 'lifetime'

  if (!hasAccess) {
    return (
      <>
        <div className="db-page-head">
          <div>
            <h1 className="db-page-title">Courses</h1>
            <p className="db-page-sub">Unlock all {(coursesRes.data || []).length}+ courses</p>
          </div>
          <Link href="/courses" className="btn-outline" style={{ fontSize: 13, padding: '11px 20px' }}>Browse catalogue →</Link>
        </div>
        <div className="db-upgrade-banner glass-card">
          <div>
            <h3>Unlock all courses</h3>
            <p>Get instant access to every course — marketing, funnels, business, content &amp; mindset.</p>
          </div>
          <Link href="/pricing" className="btn-gold" style={{ fontSize: 13, padding: '11px 24px', flexShrink: 0 }}>See plans →</Link>
        </div>
        <style>{`
          .db-page-head { display:flex;align-items:flex-start;justify-content:space-between;gap:20px;margin-bottom:40px;flex-wrap:wrap; }
          .db-page-title { font-family:var(--H);font-size:clamp(28px,4vw,44px);font-weight:900;letter-spacing:-.04em;margin:0 0 6px; }
          .db-page-sub { font-size:14px;color:var(--muted);margin:0; }
          .db-upgrade-banner { display:flex;align-items:center;justify-content:space-between;gap:20px;padding:24px 28px;border-color:rgba(196,150,58,.2);flex-wrap:wrap; }
          .db-upgrade-banner h3 { font-family:var(--H);font-size:16px;font-weight:800;margin:0 0 4px; }
          .db-upgrade-banner p { font-size:13px;color:var(--muted);margin:0; }
        `}</style>
      </>
    )
  }

  // Build progress map
  const progressMap = new Map<string, { pct: number; done: boolean }>()
  for (const p of (progressRes.data || [])) {
    progressMap.set(p.course_slug, { pct: p.progress_percent ?? 0, done: p.completed ?? false })
  }

  const initialFavorites = (favoritesRes.data || []).map(f => f.course_slug)

  const courses: CourseItem[] = (coursesRes.data || []).map(c => {
    const prog = progressMap.get(c.slug)
    return {
      slug:         c.slug,
      title:        c.title,
      excerpt:      c.excerpt ?? null,
      category:     c.category ?? 'business',
      image_url:    c.thumbnail_url ?? null,
      progress_pct: prog?.pct ?? 0,
      completed:    prog?.done ?? false,
    }
  })

  return (
    <>
      <div className="db-page-head">
        <div>
          <h1 className="db-page-title">Courses</h1>
          <p className="db-page-sub">{courses.length} courses · {plan} access</p>
        </div>
        <Link href="/courses" className="btn-outline" style={{ fontSize: 13, padding: '11px 20px' }}>Browse catalogue →</Link>
      </div>
      <DashboardCoursesGrid courses={courses} initialFavorites={initialFavorites} />
      <style>{`
        .db-page-head { display:flex;align-items:flex-start;justify-content:space-between;gap:20px;margin-bottom:32px;flex-wrap:wrap; }
        .db-page-title { font-family:var(--H);font-size:clamp(28px,4vw,44px);font-weight:900;letter-spacing:-.04em;margin:0 0 6px; }
        .db-page-sub { font-size:14px;color:var(--muted);margin:0;text-transform:capitalize; }
      `}</style>
    </>
  )
}

import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'
import { getCourseBySlug, getUserProgress } from '@/lib/lms'
import { buildMeta } from '@/lib/seo/metadata'
import { courseSchema, breadcrumbSchema } from '@/lib/seo/structuredData'
import type { CourseSection, Lesson } from '@/lib/lms'
import CourseFavoriteButton from '@/components/CourseFavoriteButton'
import CourseRatingWidget from '@/components/CourseRatingWidget'
import StarRating from '@/components/StarRating'

const CAT_LABELS: Record<string, string> = {
  marketing: 'Digital Marketing', funnels: 'Funnels & Conversion',
  business: 'Online Business', content: 'Content Creation', mindset: 'Mindset & Productivity',
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const course = await getCourseBySlug(slug).catch(() => null)
  if (!course) return { title: 'Course not found' }
  return buildMeta({
    title: course.title,
    description: course.excerpt ?? `Master ${course.title} with Marcus Vance.`,
    path: `/courses/${slug}`,
    image: course.thumbnail_url ?? undefined,
  })
}


function hasAccess(plan: string) {
  return plan === 'monthly' || plan === 'lifetime' || plan === 'elite' || plan === 'pro'
}

export default async function CoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [course, supabase] = await Promise.all([
    getCourseBySlug(slug).catch(() => null),
    createClient(),
  ])
  if (!course) notFound()

  const { data: { user } } = await supabase.auth.getUser()
  let userPlan = 'free'
  let completedLessons = new Set<string>()

  let isFavorited    = false
  let existingRating: number | null = null
  let existingReview: string | null = null
  if (user) {
    const [profileRes, favRes, ratingRes] = await Promise.all([
      supabase.from('profiles').select('plan').eq('id', user.id).single(),
      supabase.from('course_favorites').select('id').eq('user_id', user.id).eq('course_slug', slug).maybeSingle(),
      supabase.from('course_ratings').select('rating, review').eq('user_id', user.id).eq('course_slug', slug).maybeSingle(),
    ])
    userPlan       = profileRes.data?.plan ?? 'free'
    isFavorited    = !!favRes.data
    existingRating = ratingRes.data?.rating ?? null
    existingReview = ratingRes.data?.review ?? null
    if (hasAccess(userPlan)) {
      completedLessons = await getUserProgress(user.id, course.id)
    }
  }

  const access = hasAccess(userPlan)
  const sections = course.sections ?? []
  const totalLessons = sections.reduce((t, s) => t + (s.lessons?.length ?? 0), 0)
  const completedCount = completedLessons.size
  const progressPct = totalLessons > 0 ? Math.round(completedCount / totalLessons * 100) : 0

  // First lesson for "Start learning" CTA
  const firstLesson = sections[0]?.lessons?.[0]

  const ldCourse = courseSchema({ name: course.title, description: course.excerpt ?? '', slug, imageUrl: course.thumbnail_url ?? '', category: CAT_LABELS[course.category] ?? course.category })
  const ldBreadcrumb = breadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Courses', url: '/courses' }, { name: course.title, url: `/courses/${slug}` }])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ldCourse) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ldBreadcrumb) }} />

      <article className="course-wrap">
        {/* Hero */}
        <div className="course-hero">
          <div className="container">
            <div className="ch-inner">
              <div className="ch-content">
                <Link href="/courses" className="back-link">← All courses</Link>
                <div className="ch-meta">
                  <span className="eyebrow">{CAT_LABELS[course.category] ?? course.category}</span>
                  <StarRating rating={course.public_rating ?? 3.5} reviewCount={course.review_count ?? 0} showCount size={15} />
                </div>
                <h1 className="ch-title">{course.title}</h1>
                {course.excerpt && <p className="ch-excerpt">{course.excerpt}</p>}
                <div className="ch-stats">
                  {[`${totalLessons} lessons`, `${sections.length} sections`, 'Lifetime access', '30-day guarantee'].map((label, i) => (
                    <div key={i} className="ch-stat-item">
                      <span className="ch-stat-dot" />
                      <span className="cat-num">{label}</span>
                    </div>
                  ))}
                </div>

                {access && completedCount > 0 && (
                  <div className="ch-progress-bar">
                    <div className="ch-progress-fill" style={{ width: `${progressPct}%` }} />
                    <span className="ch-progress-label cat-num">{progressPct}% complete · {completedCount}/{totalLessons} lessons</span>
                  </div>
                )}

                <div className="ch-cta">
                  {access ? (
                    firstLesson ? (
                      <Link href={`/courses/${slug}/learn/${firstLesson.id}`} className="btn-gold" style={{ fontSize: '15px', padding: '17px 40px' }}>
                        {completedCount > 0 ? 'Continue →' : 'Start learning →'}
                      </Link>
                    ) : null
                  ) : user ? (
                    <>
                      <Link href="/pricing" className="btn-gold" style={{ fontSize: '15px', padding: '17px 40px' }}>Unlock this course →</Link>
                      <Link href="/dashboard" className="btn-outline" style={{ fontSize: '14px', padding: '17px 36px' }}>Dashboard</Link>
                    </>
                  ) : (
                    <>
                      <Link href="/pricing" className="btn-gold" style={{ fontSize: '15px', padding: '17px 40px' }}>Get access →</Link>
                      <Link href="/pricing" className="btn-outline" style={{ fontSize: '14px', padding: '17px 36px' }}>See pricing</Link>
                    </>
                  )}
                  {user && <CourseFavoriteButton slug={slug} initialFavorited={isFavorited} />}
                </div>
              </div>
              <div className="ch-image">
                {course.thumbnail_url ? (
                  <Image src={course.thumbnail_url} alt={course.title} width={640} height={360} className="ch-img" priority />
                ) : (
                  <div className="ch-img-placeholder"><span className="cat-num" style={{ color: 'var(--gold2)' }}>{course.category.toUpperCase()}</span></div>
                )}
                {!access && (
                  <div className="ch-lock-overlay">
                    <svg width="24" height="28" viewBox="0 0 24 28" fill="none">
                      <rect x="4" y="12" width="16" height="14" rx="3" stroke="var(--gold2)" strokeWidth="1.5"/>
                      <path d="M8 12V8a4 4 0 018 0v4" stroke="var(--gold2)" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    <span className="cat-num" style={{ color: 'var(--gold2)', letterSpacing: '.1em' }}>MEMBERS ONLY</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Curriculum */}
        {sections.length > 0 && (
          <div className="curriculum-wrap">
            <div className="container">
              <div className="curriculum-layout">
                <div className="curriculum-main">
                  <h2 className="curriculum-title">Course Curriculum</h2>
                  <div className="curriculum-meta cat-num">{sections.length} sections · {totalLessons} lessons</div>

                  <div className="sections-list">
                    {sections.map((sec: CourseSection, si: number) => (
                      <div key={sec.id} className="sec-item">
                        <div className="sec-header">
                          <span className="sec-num cat-num">{String(si + 1).padStart(2, '0')}</span>
                          <div className="sec-info">
                            <h3 className="sec-title">{sec.title || `Section ${si + 1}`}</h3>
                            {sec.description && <p className="sec-desc">{sec.description}</p>}
                          </div>
                          <span className="sec-count cat-num">{sec.lessons?.length ?? 0} lessons</span>
                        </div>
                        <div className="lessons-list">
                          {(sec.lessons ?? []).map((les: Lesson) => {
                            const done = completedLessons.has(les.id)
                            const canAccess = access || les.is_preview
                            return (
                              <div key={les.id} className={`les-item ${done ? 'done' : ''} ${canAccess ? 'accessible' : 'locked'}`}>
                                {canAccess ? (
                                  <Link href={`/courses/${slug}/learn/${les.id}`} className="les-link">
                                    <span className="les-icon">{done ? '✓' : les.lesson_type === 'quiz' ? '?' : '▶'}</span>
                                    <span className="les-title">{les.title}</span>
                                    {les.is_preview && !access && <span className="les-preview-badge cat-num">FREE</span>}
                                  </Link>
                                ) : (
                                  <div className="les-link locked">
                                    <span className="les-icon">🔒</span>
                                    <span className="les-title">{les.title}</span>
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sidebar */}
                <aside className="course-sidebar">
                  <div className="cs-card glass-card">
                    {access ? (
                      <>
                        <div className="cs-progress-ring">
                          <span className="cs-pct">{progressPct}%</span>
                          <span className="cat-num" style={{ fontSize: 9 }}>COMPLETE</span>
                        </div>
                        {firstLesson && (
                          <Link href={`/courses/${slug}/learn/${firstLesson.id}`} className="btn-gold" style={{ width: '100%', justifyContent: 'center' }}>
                            {completedCount > 0 ? 'Continue →' : 'Start →'}
                          </Link>
                        )}
                        <CourseRatingWidget
                          slug={slug}
                          initialRating={existingRating}
                          initialReview={existingReview}
                        />
                      </>
                    ) : (
                      <>
                        <h3>Get instant access</h3>
                        <p>Join 12,400+ entrepreneurs with a Marcus Vance membership.</p>
                        <Link href="/pricing" className="btn-gold" style={{ width: '100%', justifyContent: 'center' }}>Unlock →</Link>
                        <div className="cs-guarantees">
                          <span className="cat-num">✓ All {totalLessons} lessons</span>
                          <span className="cat-num">✓ Lifetime access</span>
                          <span className="cat-num">✓ 30-day guarantee</span>
                        </div>
                      </>
                    )}
                  </div>
                </aside>
              </div>
            </div>
          </div>
        )}
      </article>

      <style>{`
        .course-wrap { padding-top: var(--nav-h); }
        .course-hero { padding: 60px 0 80px; background: radial-gradient(ellipse 70% 50% at 50% -10%, rgba(196,150,58,0.08) 0%, transparent 70%); border-bottom: 1px solid var(--border); }
        .ch-inner { display: grid; grid-template-columns: 1.2fr 1fr; gap: 60px; align-items: start; }
        .back-link { display: inline-flex; align-items: center; gap: 6px; font-family: var(--MONO); font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); text-decoration: none; margin-bottom: 28px; transition: color .2s; }
        .back-link:hover { color: var(--gold2); }
        .ch-meta { display: flex; align-items: center; gap: 16px; margin-bottom: 20px; flex-wrap: wrap; }
        .ch-stars { font-size: 13px; color: var(--gold); }
        .ch-stars span { color: var(--muted); font-size: 12px; margin-left: 4px; }
        .ch-title { font-family: var(--H); font-size: clamp(28px, 4.5vw, 56px); font-weight: 900; letter-spacing: -0.04em; line-height: 1.05; margin-bottom: 20px; }
        .ch-excerpt { font-size: 16px; color: var(--muted); line-height: 1.75; margin-bottom: 32px; max-width: 560px; }
        .ch-stats { display: flex; flex-wrap: wrap; gap: 20px; margin-bottom: 28px; padding: 20px 0; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
        .ch-stat-item { display: flex; align-items: center; gap: 8px; font-size: 13px; }
        .ch-stat-dot { width: 4px; height: 4px; border-radius: 50%; background: var(--gold); flex-shrink: 0; }
        .ch-progress-bar { height: 4px; background: var(--border); border-radius: 2px; margin-bottom: 20px; position: relative; }
        .ch-progress-fill { height: 100%; background: linear-gradient(90deg,var(--gold),var(--gold2)); border-radius: 2px; transition: width .5s; }
        .ch-progress-label { position: absolute; top: 8px; right: 0; font-size: 10px; color: var(--muted); }
        .ch-cta { display: flex; gap: 14px; flex-wrap: wrap; margin-top: 12px; }
        .ch-image { position: relative; }
        .ch-img { width: 100%; border-radius: 16px; aspect-ratio: 16/9; object-fit: cover; }
        .ch-img-placeholder { width: 100%; aspect-ratio: 16/9; border-radius: 16px; background: var(--bg2); display: flex; align-items: center; justify-content: center; border: 1px solid var(--border); }
        .ch-lock-overlay { position: absolute; inset: 0; border-radius: 16px; background: rgba(5,6,9,.55); backdrop-filter: blur(4px); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; }
        .curriculum-wrap { padding: 80px 0 120px; }
        .curriculum-layout { display: grid; grid-template-columns: 1fr 300px; gap: 60px; align-items: start; }
        .curriculum-title { font-family: var(--H); font-size: clamp(22px,3vw,32px); font-weight: 900; letter-spacing: -.04em; margin-bottom: 8px; }
        .curriculum-meta { color: var(--muted); font-size: 12px; margin-bottom: 32px; }
        .sections-list { display: flex; flex-direction: column; gap: 2px; }
        .sec-item { border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
        .sec-header { display: flex; align-items: flex-start; gap: 16px; padding: 20px; background: var(--glass); }
        .sec-num { font-family: var(--MONO); font-size: 11px; color: var(--border2); min-width: 24px; padding-top: 2px; }
        .sec-info { flex: 1; }
        .sec-title { font-family: var(--H); font-size: 15px; font-weight: 700; letter-spacing: -.02em; margin: 0 0 4px; }
        .sec-desc { font-size: 12px; color: var(--muted); line-height: 1.5; margin: 0; }
        .sec-count { font-family: var(--MONO); font-size: 9px; color: var(--muted); white-space: nowrap; padding-top: 2px; }
        .lessons-list { padding: 0 20px 12px; }
        .les-item { border-top: 1px solid var(--border); }
        .les-link { display: flex; align-items: center; gap: 12px; padding: 11px 0; text-decoration: none; color: var(--fg); transition: color .15s; }
        .les-link:not(.locked):hover { color: var(--gold2); }
        .les-link.locked { opacity: .45; cursor: default; }
        .les-icon { font-size: 11px; color: var(--muted); width: 16px; flex-shrink: 0; text-align: center; }
        .les-item.done .les-icon { color: #4caf50; }
        .les-title { font-size: 13px; flex: 1; line-height: 1.4; }
        .les-preview-badge { background: rgba(196,150,58,.1); color: var(--gold2); border: 1px solid rgba(196,150,58,.2); font-size: 8px; padding: 2px 8px; border-radius: 100px; flex-shrink: 0; }
        .course-sidebar { position: sticky; top: calc(var(--nav-h) + 24px); }
        .cs-card { padding: 28px; display: flex; flex-direction: column; gap: 16px; }
        .cs-progress-ring { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 16px 0; }
        .cs-pct { font-family: var(--MONO); font-size: 40px; font-weight: 400; letter-spacing: -.04em; color: var(--gold2); line-height: 1; }
        .cs-card h3 { font-family: var(--H); font-size: 17px; font-weight: 800; letter-spacing: -.02em; margin: 0; }
        .cs-card p { font-size: 13px; color: var(--muted); line-height: 1.65; margin: 0; }
        .cs-guarantees { display: flex; flex-direction: column; gap: 6px; padding-top: 12px; border-top: 1px solid var(--border); }
        @media(max-width:1000px){.ch-inner{grid-template-columns:1fr}.curriculum-layout{grid-template-columns:1fr}.course-sidebar{display:none}}
        @media(max-width:640px){.ch-cta{flex-direction:column}}
      `}</style>
    </>
  )
}

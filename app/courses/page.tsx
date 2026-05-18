import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import RevealSection from '@/components/RevealSection'
import FormationsClient from '../formations/FormationsClient'
import { getCourseListCached } from '@/lib/lms'
import { getCourses, categorizeCourseName, stripHtml } from '@/lib/wordpress'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('formations')
  return {
    title: `Marcus Vance — ${t('heroLabel')}`,
    description: t('heroSub'),
  }
}

const CATS = [
  { key: 'all',       label: 'All courses',  code: '00' },
  { key: 'marketing', label: 'Marketing',    code: '01' },
  { key: 'funnels',   label: 'Funnels',      code: '02' },
  { key: 'business',  label: 'Business',     code: '03' },
  { key: 'content',   label: 'Content',      code: '04' },
  { key: 'mindset',   label: 'Mindset',      code: '05' },
]

export default async function CoursesPage() {
  const [supabaseCourses, wpCourses, t] = await Promise.all([
    getCourseListCached().catch(() => []),
    getCourses(200).catch(() => []),
    getTranslations('formations'),
  ])

  // Prefer Supabase courses (migrated + structured); fall back to live WordPress if empty
  const coursesWithCat = supabaseCourses.length > 0
    ? supabaseCourses.map(c => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        cat: c.category,
        imgUrl: c.thumbnail_url ?? null,
        excerptText: (c.excerpt ?? '').slice(0, 110),
        publicRating: c.public_rating ?? 3.5,
        reviewCount: c.review_count ?? 0,
      }))
    : wpCourses.map(c => ({
        id: String(c.id),
        slug: c.slug,
        title: stripHtml(c.title.rendered),
        cat: categorizeCourseName(c.title.rendered),
        imgUrl: c._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? null,
        excerptText: stripHtml(c.excerpt.rendered).slice(0, 110),
        publicRating: 3.5,
        reviewCount: 0,
      }))

  const counts: Record<string, number> = { all: coursesWithCat.length }
  coursesWithCat.forEach(c => { counts[c.cat] = (counts[c.cat] || 0) + 1 })

  return (
    <>
      <section className="page-hero f-hero">
        <div className="container">
          <RevealSection>
            <span className="eyebrow">{t('heroLabel')}</span>
            <h1>
              <span className="grad-text">{coursesWithCat.length}</span> {t('heroTitle')}<br />
              <em>{t('heroTitleEm')}</em>
            </h1>
            <p>{t('heroSub')}</p>
          </RevealSection>
        </div>
      </section>

      <FormationsClient courses={coursesWithCat} cats={CATS} counts={counts} />

      <style>{`
        .f-hero { background: radial-gradient(ellipse 70% 50% at 50% 0%, rgba(196,150,58,0.09) 0%, transparent 70%); }
        .f-hero h1 {
          font-size: clamp(44px, 8vw, 100px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 0.92;
          margin: 20px 0 20px;
        }
        .f-hero h1 em { font-style: normal; color: var(--muted); }
        .f-hero p { font-size: 18px; color: var(--muted); max-width: 500px; line-height: 1.7; }
      `}</style>
    </>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { getTranslations, getMessages } from 'next-intl/server'
import HomeHero from '@/components/HomeHero'
import ClipReveal from '@/components/ClipReveal'
import AnimatedText from '@/components/AnimatedText'
import AnimatedCounter from '@/components/AnimatedCounter'
import NewsletterForm from '@/components/NewsletterForm'
import FeaturedGrid from '@/components/FeaturedGrid'
import SplitWipe from '@/components/SplitWipe'
import { getPosts, getCourses, categorizeCourseName, stripHtml } from '@/lib/wordpress'
import { getCourseList } from '@/lib/lms'
import { getSiteStats } from '@/lib/site-stats'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteStats()
  return {
    title: 'Marcus Vance — Build Skills That Generate Income',
    description: `${s.studentCount.toLocaleString('en-US')}+ entrepreneurs trained. ${s.courseCount} premium courses in digital marketing, funnels, online business. Proven results.`,
  }
}

export default async function HomePage() {
  const [supabaseCourses, wpCourses, posts, stats, messages, tStmt, tTestimonials, tBlog, tCta, tModules, tStats, tNl] = await Promise.all([
    getCourseList().catch(() => []),
    getCourses(200).catch(() => []),
    getPosts(1, 6).catch(() => []),
    getSiteStats(),
    getMessages(),
    getTranslations('statement'),
    getTranslations('testimonials'),
    getTranslations('blog'),
    getTranslations('cta'),
    getTranslations('modules'),
    getTranslations('hero'),
    getTranslations('newsletter'),
  ])

  type PhaseMsg = { phase: string; num: string; title: string; desc: string; tag: string }
  const rawPhases = messages.phases as PhaseMsg[] | undefined
  const enFallbackPhases: PhaseMsg[] = [
    { phase: 'PHASE/LEARN',   num: '001', title: 'Master\nthe fundamentals.', desc: 'Every course builds from solid foundations to advanced strategies. No vague content — only actionable systems that work in the real world.',   tag: 'FOUNDATIONS' },
    { phase: 'PHASE/EXECUTE', num: '002', title: 'Apply.\nImmediately.',       desc: 'Every module ends with a concrete action plan. You leave with a strategy ready to implement, not just theory or vague inspiration.',           tag: 'ACTION' },
    { phase: 'PHASE/SCALE',   num: '003', title: 'Multiply\nyour results.',    desc: 'Once the system is in place, you learn exactly how to scale it. More clients, more revenue, less effort. Compounding returns.',                tag: 'GROWTH' },
    { phase: 'PHASE/PROFIT',  num: '004', title: 'Build\nyour empire.',        desc: 'The ultimate goal: a revenue machine that runs itself. Sustainable online business, real financial freedom, total independence.',              tag: 'RESULTS' },
  ]
  const phases = (rawPhases && rawPhases.length > 0) ? rawPhases : enFallbackPhases

  const courses = supabaseCourses.length > 0
    ? supabaseCourses.map(c => {
        const wpCourse = c.wp_id != null ? wpCourses.find(w => w.id === c.wp_id) : null
        const wpThumb  = wpCourse?._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? null
        return { id: c.id, slug: c.slug, title: c.title, category: c.category, thumbnail_url: c.thumbnail_url ?? wpThumb }
      })
    : wpCourses.map(c => ({ id: String(c.id), slug: c.slug, title: stripHtml(c.title.rendered), category: categorizeCourseName(c.title.rendered), thumbnail_url: c._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? null }))

  const featuredCourses = courses.slice(0, 9).map(c => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    cat: c.category,
    imgUrl: c.thumbnail_url,
  }))

  const CATS = [
    { key: 'marketing', label: 'MARKETING',  num: '001', desc: 'SEO, paid ads, email, brand strategy' },
    { key: 'funnels',   label: 'FUNNELS',    num: '002', desc: 'Conversion, landing pages, lead gen' },
    { key: 'business',  label: 'BUSINESS',   num: '003', desc: 'Online business systems & strategy' },
    { key: 'content',   label: 'CONTENT',    num: '004', desc: 'Copywriting, video, storytelling' },
    { key: 'mindset',   label: 'MINDSET',    num: '005', desc: 'Productivity, focus, mental models' },
  ]

  const testimonials = [
    { q: "In 3 months I quit my job. I generated $12,000 applying exactly what Marcus teaches in the funnel module.", n: 'Jordan M.', role: 'Ex-employee → Entrepreneur', badge: '+$12k/mo', init: 'JM', study: '01.03' },
    { q: "My Instagram went from 200 to 18,000 followers organically in 6 weeks. Revenue: ×4.", n: 'Sarah A.', role: 'Wellness coach', badge: '×90 audience', init: 'SA', study: '02.07' },
    { q: "I tried 4 other courses before. None came close. ROI in less than 2 weeks.", n: 'Kevin T.', role: 'E-commerce', badge: '4×ROI', init: 'KT', study: '03.11' },
    { q: "Revenue ×3 in 4 months. The mindset module literally changed my life.", n: 'Marie P.', role: 'Freelance consultant', badge: '×3 revenue', init: 'MP', study: '04.13' },
    { q: "I reduced my CPL from $18 to $3.40 while doubling my lead volume.", n: 'Romain D.', role: 'Media buyer', badge: 'CPL -81%', init: 'RD', study: '05.02' },
    { q: "ROI over the last 12 months is 847%. Best investment of my career.", n: 'Aïcha N.', role: 'Digital agency', badge: '×8.5 ROI', init: 'AN', study: '06.09' },
  ]

  return (
    <>
      {/* ── HERO ─────────────────────────── */}
      <HomeHero stats={stats} />

      {/* ── MARQUEE ─────────────────────── */}
      <div className="marquee-wrap">
        <div className="marquee-inner">
          {['DIGITAL MARKETING', 'FUNNELS', 'ONLINE BUSINESS', 'CONTENT CREATION', 'MINDSET', 'GROWTH HACKING', 'COPYWRITING', 'AUTOMATION', 'E-COMMERCE', 'PERSONAL BRANDING'].flatMap((t, i) => [
            <span key={`a-${i}`} className="marquee-item">{t} <span className="dot">·</span></span>,
          ])}
          {['DIGITAL MARKETING', 'FUNNELS', 'ONLINE BUSINESS', 'CONTENT CREATION', 'MINDSET', 'GROWTH HACKING', 'COPYWRITING', 'AUTOMATION', 'E-COMMERCE', 'PERSONAL BRANDING'].map((t, i) => (
            <span key={`b-${i}`} className="marquee-item">{t} <span className="dot">·</span></span>
          ))}
        </div>
      </div>

      {/* ── FEATURED COURSES GRID ────────── */}
      <FeaturedGrid courses={featuredCourses} />

      {/* ── STATEMENT FULL-BLEED ─────────── */}
      <section className="stmt-section">
        <div className="stmt-bg" />

        {/* Full-bleed split layout */}
        <div className="stmt-layout">
          {/* Left: image panel */}
          <SplitWipe className="stmt-img-col" speed={1.3} delay={0.1} start="top 85%">
            <div className="stmt-img-inner">
              <Image
                src="/images/stmt-visual.jpg"
                alt="Entrepreneur overlooking the city"
                fill
                sizes="50vw"
                className="stmt-photo"
              />
              <div className="stmt-img-gradient" />
              <div className="stmt-img-scan" />
              {/* Floating quote */}
              <div className="stmt-float">
                <span className="cat-num" style={{ display: 'block', marginBottom: 8 }}>MARCUS VANCE — 2026</span>
                <p className="stmt-float-q">"Knowledge without execution is just entertainment."</p>
              </div>
            </div>
          </SplitWipe>

          {/* Right: text */}
          <div className="stmt-text-col">
            <ClipReveal direction="fade">
              <span className="cat-num" style={{ display: 'block', marginBottom: 32 }}>{tStmt('catNum')} / STATEMENT</span>
            </ClipReveal>
            <AnimatedText
              html={`${tStmt('line1')}<br>${tStmt('line2')}<br><em class="grad-text" style="font-style:normal">${tStmt('line3')}</em>`}
              as="h2"
              className="stmt-text"
              by="chars"
              stagger={0.018}
              triggerStart="top 85%"
            />
            <ClipReveal direction="fade" delay={0.4}>
              <p className="stmt-sub">{tStmt('sub')}</p>
              <div className="stmt-actions">
                <Link href="/courses" className="btn-gold" style={{ fontSize: '14px', padding: '16px 36px' }}>
                  {tCta('primary')}
                </Link>
                <Link href="/pricing" className="btn-outline" style={{ fontSize: '13px', padding: '16px 32px' }}>
                  {tCta('secondary')}
                </Link>
              </div>
            </ClipReveal>
          </div>
        </div>
      </section>

      {/* ── PHASES ──────────────────────── */}
      <section className="ph-section">
        <div className="ph-eyebrow">
          <ClipReveal direction="left">
            <span className="cat-num">THE METHOD — FOUR PHASES</span>
          </ClipReveal>
          <div className="ph-line" />
        </div>

        {phases.map((p, i) => (
          <div key={i} className="ph-row">
            <div className="ph-row-num">
              <ClipReveal direction="up">
                <span className="ph-big-num">{p.num}</span>
              </ClipReveal>
            </div>
            <div className="ph-row-content">
              <div className="ph-row-left">
                <span className="cat-num">PHASE / {p.phase}</span>
                <AnimatedText
                  html={p.title.replace(/\n/g, '<br>')}
                  as="h3"
                  className="ph-title"
                  by="words"
                  stagger={0.06}
                  triggerStart="top 88%"
                />
              </div>
              <div className="ph-row-right">
                <ClipReveal direction="fade" delay={0.1}>
                  <p className="ph-desc">{p.desc}</p>
                  <span className="ph-tag">— {p.tag}</span>
                </ClipReveal>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* ── STATS BAR ───────────────────── */}
      <section className="sv-section">
        <div className="container">
          <div className="sv-grid">
            {[
              { value: stats.studentCount,    suffix: '+',  decimals: 0, label: tStats('stat1').toUpperCase() },
              { value: stats.courseCount,      suffix: '+',  decimals: 0, label: tStats('stat3').toUpperCase() },
              { value: stats.rating,           suffix: '/5', decimals: 1, label: tStats('stat4').toUpperCase() },
              { value: stats.satisfactionPct,  suffix: '%',  decimals: 0, label: tStats('stat2').toUpperCase() },
            ].map((s, i) => (
              <ClipReveal key={i} direction="up" delay={i * 0.07}>
                <div className="sv-item">
                  <div className="sv-num">
                    <AnimatedCounter value={s.value} suffix={s.suffix} decimals={s.decimals} />
                  </div>
                  <div className="sv-label cat-num">{s.label}</div>
                </div>
              </ClipReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── DISCIPLINES ─────────────────── */}
      <section className="disc-section">
        <div className="disc-eyebrow">
          <ClipReveal direction="fade">
            <span className="cat-num">{tModules('sectionLabel')}</span>
          </ClipReveal>
          <div className="disc-rule" />
          <ClipReveal direction="fade" delay={0.1}>
            <p className="disc-sub">{stats.disciplineCount} disciplines · {stats.courseCount} courses</p>
          </ClipReveal>
        </div>

        {CATS.map((cat, i) => {
          const count = courses.filter(c => c.category === cat.key).length
          return (
            <ClipReveal key={i} direction="up" delay={i * 0.04}>
              <Link href={`/courses?cat=${cat.key}`} className="disc-row">
                <span className="disc-num">{cat.num}</span>
                <div className="disc-main">
                  <h3 className="disc-label">{cat.label}</h3>
                  <p className="disc-desc">{cat.desc}</p>
                </div>
                <div className="disc-meta">
                  <span className="cat-num">{count || '—'} courses</span>
                  <span className="disc-arrow">→</span>
                </div>
              </Link>
            </ClipReveal>
          )
        })}
      </section>

      {/* ── RESULTS ─────────────────────── */}
      <section className="trow-section">
        <div className="trow-header">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>{tTestimonials('sectionLabel')}</span>
            <h2 className="trow-title">
              {tTestimonials('sectionTitle')}<br />
              <em className="grad-text" style={{ fontStyle: 'normal' }}>{tTestimonials('sectionTitleEm')}</em>
            </h2>
          </ClipReveal>
          <ClipReveal direction="fade">
            <Link href="/results" className="btn-text">{tTestimonials('seeAll')}</Link>
          </ClipReveal>
        </div>

        {testimonials.map((t, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.04}>
            <div className="trow">
              <span className="trow-idx">{t.study.split('.')[0]}</span>
              <div className="trow-avatar">{t.init}</div>
              <div className="trow-info">
                <span className="trow-name">{t.n}</span>
                <span className="trow-role">{t.role}</span>
              </div>
              <p className="trow-quote">&ldquo;{t.q}&rdquo;</p>
              <span className="trow-badge">{t.badge}</span>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── MARQUEE reverse ─────────────── */}
      <div className="marquee-wrap" style={{ borderBottom: 'none' }}>
        <div className="marquee-inner reverse">
          {[...CATS, ...CATS].map((c, i) => (
            <span key={i} className="marquee-item">
              MODULE — {c.num} / {c.label} <span className="dot">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── BLOG ────────────────────────── */}
      {posts.length > 0 && (
        <section className="blog-section">
          <div className="container">
            <div className="blog-header">
              <ClipReveal direction="up">
                <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>{tBlog('sectionLabel')}</span>
                <h2 className="blog-title">
                  {tBlog('sectionTitle')}<br />
                  <em className="grad-text" style={{ fontStyle: 'normal' }}>{tBlog('sectionTitleEm')}</em>
                </h2>
              </ClipReveal>
              <Link href="/blog" className="btn-text">{tBlog('readAll')}</Link>
            </div>
            <div className="blog-grid">
              {posts.slice(0, 3).map((post, i) => {
                const wpImg = post._embedded?.['wp:featuredmedia']?.[0]?.source_url
                return (
                  <ClipReveal key={post.id} direction="up" delay={i * 0.08}>
                    <Link href={`/blog/${post.slug}`} className="blog-card">
                      <SplitWipe className="blog-img-wrap" speed={1.0} delay={i * 0.08} start="top 92%">
                        {wpImg ? (
                          <Image
                            src={wpImg}
                            alt={post.title.rendered}
                            fill
                            sizes="(max-width:900px) 100vw, 33vw"
                            className="blog-img"
                          />
                        ) : (
                          <div style={{
                            position: 'absolute', inset: 0,
                            background: `linear-gradient(${135 + i * 15}deg, rgba(196,150,58,0.18) 0%, rgba(5,6,9,1) 100%)`,
                          }} />
                        )}
                        <div className="blog-img-overlay" />
                        <span className="blog-img-num cat-num">0{i + 1}</span>
                      </SplitWipe>
                      <div className="blog-body">
                        <span className="cat-num">
                          {new Date(post.date).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                        <h3 className="blog-card-title" dangerouslySetInnerHTML={{ __html: post.title.rendered }} />
                        <span className="btn-text" style={{ fontSize: 10 }}>READ ARTICLE →</span>
                      </div>
                    </Link>
                  </ClipReveal>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── NEWSLETTER ──────────────────── */}
      <section className="nl-section">
        <div className="container">
          <div className="nl-inner glass-card">
            <div className="nl-text">
              <ClipReveal direction="up">
                <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>{tNl('eyebrow')}</span>
                <h2 className="nl-title">
                  {tNl('title')}<br />
                  <em className="grad-text" style={{ fontStyle: 'normal' }}>{tNl('titleEm')}</em>
                </h2>
              </ClipReveal>
              <ClipReveal direction="fade" delay={0.2}>
                <p className="nl-sub">{tNl('sub')}</p>
              </ClipReveal>
            </div>
            <div className="nl-form-col">
              <ClipReveal direction="fade" delay={0.3}>
                <NewsletterForm />
                <p className="nl-legal cat-num" style={{ marginTop: 14, opacity: .4 }}>{tNl('legal')}</p>
              </ClipReveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ────────────────────── */}
      <section className="fcta-section">
        <div className="container">
          <ClipReveal direction="fade">
            <div className="fcta-label">
              <span className="cat-num">MARCUS VANCE — 2026</span>
              <div className="fcta-rule" />
            </div>
          </ClipReveal>
          <AnimatedText
            html={`${tCta('line1')}<br><em class="grad-text" style="font-style:normal">${tCta('line2')}</em>`}
            as="h2"
            className="fcta-title"
            by="chars"
            stagger={0.016}
            triggerStart="top 88%"
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p className="fcta-sub">{tCta('sub')}</p>
            <div className="fcta-actions">
              <Link href="/courses" className="btn-gold" style={{ fontSize: '15px', padding: '18px 44px' }}>
                {tCta('primary')}
              </Link>
              <Link href="/pricing" className="btn-outline" style={{ fontSize: '14px', padding: '18px 36px' }}>
                {tCta('secondary')}
              </Link>
            </div>
            <p className="cat-num" style={{ marginTop: 32, display: 'block', opacity: .35 }}>
              {tCta('note')}
            </p>
          </ClipReveal>
        </div>
      </section>

      <style>{`
        /* ── STATEMENT ──────────────────── */
        .stmt-section {
          position: relative;
          border-top: 1px solid var(--border);
          overflow: hidden;
        }
        .stmt-bg {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 80% 60% at 100% 50%, rgba(196,150,58,0.06) 0%, transparent 60%),
            radial-gradient(ellipse 60% 80% at 0% 50%, rgba(196,150,58,0.03) 0%, transparent 60%);
          pointer-events: none;
        }
        .stmt-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          min-height: 80vh;
        }

        /* left image col */
        .stmt-img-col {
          position: relative;
          border-right: 1px solid var(--border);
        }
        .stmt-img-inner {
          position: relative;
          height: 100%;
          min-height: 80vh;
          overflow: hidden;
        }
        .stmt-photo {
          object-fit: cover;
          object-position: center top;
          filter: brightness(0.85) contrast(1.06);
        }
        .stmt-img-gradient {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(to right,  rgba(5,6,9,0.28) 0%, transparent 55%),
            linear-gradient(to top,    rgba(5,6,9,0.55) 0%, transparent 40%);
          pointer-events: none;
        }
        .stmt-img-scan {
          position: absolute;
          inset: 0;
          background: repeating-linear-gradient(
            0deg,
            transparent,
            transparent 3px,
            rgba(255,255,255,0.008) 3px,
            rgba(255,255,255,0.008) 4px
          );
        }
        .stmt-float {
          position: absolute;
          bottom: 48px;
          left: 40px;
          right: 40px;
          background: rgba(5,6,9,0.7);
          border: 1px solid var(--border2);
          border-radius: 14px;
          padding: 24px 28px;
          backdrop-filter: blur(12px);
        }
        .stmt-float-q {
          font-family: var(--H);
          font-size: clamp(15px, 1.4vw, 20px);
          font-weight: 700;
          font-style: italic;
          line-height: 1.5;
          color: var(--fg2);
          letter-spacing: -.02em;
        }

        /* right text col */
        .stmt-text-col {
          padding: 80px var(--page-px);
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 0;
          position: relative;
          z-index: 1;
        }
        .stmt-text {
          font-family: var(--H);
          font-size: clamp(44px, 6.5vw, 100px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.88;
          margin-bottom: 48px;
        }
        .stmt-sub {
          font-size: 16px;
          color: var(--muted);
          line-height: 1.8;
          max-width: 420px;
          margin-bottom: 32px;
        }
        .stmt-actions { display: flex; gap: 14px; flex-wrap: wrap; }

        /* ── STATS BAR ──────────────────── */
        .sv-section {
          padding: 72px 0;
          border-top: 1px solid var(--border);
          background: var(--bg1);
        }
        .sv-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1px;
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
          background: var(--border);
        }
        .sv-item {
          background: var(--bg1);
          padding: 36px 32px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          transition: background .3s;
        }
        .sv-item:hover { background: var(--bg2); }
        .sv-num {
          font-family: var(--H);
          font-size: clamp(36px, 4.5vw, 60px);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1;
          background: linear-gradient(135deg, var(--gold), var(--gold2));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .sv-label { opacity: .6; }

        /* ── NEWSLETTER ──────────────────── */
        .nl-section {
          padding: 80px 0;
          border-top: 1px solid var(--border);
        }
        .nl-inner {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 60px;
          padding: 56px 60px;
          align-items: center;
        }
        .nl-title {
          font-family: var(--H);
          font-size: clamp(32px, 4vw, 52px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          margin-top: 8px;
        }
        .nl-sub {
          font-size: 14px;
          color: var(--muted);
          line-height: 1.8;
          margin-top: 16px;
          max-width: 400px;
        }
        .nl-form-col { display: flex; flex-direction: column; justify-content: center; }

        /* ── PHASES ─────────────────────── */
        .ph-section {
          padding: 0;
          border-top: 1px solid var(--border);
        }
        .ph-eyebrow {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 40px var(--page-px);
          border-bottom: 1px solid var(--border);
        }
        .ph-line { flex: 1; height: 1px; background: var(--border); }
        .ph-row {
          display: grid;
          grid-template-columns: 160px 1fr;
          border-bottom: 1px solid var(--border);
          min-height: 200px;
        }
        .ph-row-num {
          border-right: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 24px;
        }
        .ph-big-num {
          font-family: var(--MONO);
          font-size: clamp(48px, 7vw, 100px);
          font-weight: 400;
          color: var(--border2);
          letter-spacing: -.04em;
          line-height: 1;
        }
        .ph-row-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
        }
        .ph-row-left {
          padding: 40px var(--page-px);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .ph-title {
          font-family: var(--H);
          font-size: clamp(28px, 3.5vw, 50px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
        }
        .ph-row-right {
          padding: 40px var(--page-px);
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 16px;
        }
        .ph-desc {
          font-size: 14px;
          color: var(--muted);
          line-height: 1.85;
          max-width: 440px;
        }
        .ph-tag {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .14em;
          color: var(--gold2);
          text-transform: uppercase;
        }

        /* ── DISCIPLINES ─────────────────── */
        .disc-section { border-top: 1px solid var(--border); }
        .disc-eyebrow {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 40px var(--page-px);
          border-bottom: 1px solid var(--border);
        }
        .disc-rule { flex: 1; height: 1px; background: var(--border); }
        .disc-sub { font-size: 12px; color: var(--muted); white-space: nowrap; }
        .disc-row {
          display: grid;
          grid-template-columns: 100px 1fr auto;
          align-items: center;
          gap: 40px;
          padding: 32px var(--page-px);
          border-bottom: 1px solid var(--border);
          text-decoration: none;
          color: inherit;
          transition: background .25s;
          position: relative;
        }
        .disc-row::before {
          content: '';
          position: absolute;
          left: 0; top: 0; bottom: 0;
          width: 3px;
          background: var(--gold2);
          transform: scaleY(0);
          transition: transform .3s cubic-bezier(.16,1,.3,1);
          transform-origin: bottom;
        }
        .disc-row:hover { background: var(--glass); }
        .disc-row:hover::before { transform: scaleY(1); }
        .disc-num {
          font-family: var(--MONO);
          font-size: clamp(32px, 4vw, 52px);
          font-weight: 400;
          color: var(--border2);
          letter-spacing: -.04em;
          line-height: 1;
        }
        .disc-main { flex: 1; }
        .disc-label {
          font-family: var(--H);
          font-size: clamp(20px, 3vw, 42px);
          font-weight: 900;
          letter-spacing: -0.04em;
          color: var(--fg);
          margin-bottom: 6px;
        }
        .disc-desc { font-size: 13px; color: var(--muted); line-height: 1.5; }
        .disc-meta { display: flex; align-items: center; gap: 18px; }
        .disc-arrow {
          font-size: 18px;
          color: var(--muted);
          transition: transform .2s, color .2s;
        }
        .disc-row:hover .disc-arrow { transform: translateX(6px); color: var(--gold2); }

        /* ── RESULTS ────────────────────── */
        .trow-section {
          border-top: 1px solid var(--border);
          background: var(--bg1);
        }
        .trow-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          padding: 72px var(--page-px) 48px;
          border-bottom: 1px solid var(--border);
          flex-wrap: wrap;
          gap: 24px;
        }
        .trow-title {
          font-family: var(--H);
          font-size: clamp(36px, 5vw, 68px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          margin-top: 12px;
        }
        .trow {
          display: grid;
          grid-template-columns: 56px 48px 180px 1fr auto;
          align-items: center;
          gap: 32px;
          padding: 28px var(--page-px);
          border-bottom: 1px solid var(--border);
          transition: background .25s;
        }
        .trow:hover { background: var(--glass); }
        .trow-idx {
          font-family: var(--MONO);
          font-size: clamp(24px, 3vw, 40px);
          font-weight: 400;
          color: var(--border2);
          letter-spacing: -.04em;
          line-height: 1;
        }
        .trow-avatar {
          width: 44px; height: 44px;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(196,150,58,.22), rgba(232,184,75,.06));
          border: 1px solid rgba(196,150,58,.22);
          display: flex; align-items: center; justify-content: center;
          font-family: var(--H); font-weight: 800; font-size: 12px; color: var(--gold2);
          flex-shrink: 0;
        }
        .trow-info { display: flex; flex-direction: column; gap: 3px; }
        .trow-name { font-family: var(--H); font-weight: 700; font-size: 14px; letter-spacing: -.01em; }
        .trow-role { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; }
        .trow-quote {
          font-size: 13px;
          color: var(--fg2);
          font-style: italic;
          line-height: 1.5;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          opacity: .8;
        }
        .trow-badge {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--gold2);
          background: rgba(196,150,58,.08);
          border: 1px solid rgba(196,150,58,.2);
          padding: 5px 14px;
          border-radius: 100px;
          white-space: nowrap;
          text-transform: uppercase;
        }

        /* ── BLOG ───────────────────────── */
        .blog-section {
          padding: 100px 0;
          border-top: 1px solid var(--border);
        }
        .blog-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 56px;
          flex-wrap: wrap;
          gap: 24px;
        }
        .blog-title {
          font-family: var(--H);
          font-size: clamp(36px, 5vw, 68px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          margin-top: 12px;
        }
        .blog-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1px;
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
          background: var(--border);
        }
        .blog-card {
          background: var(--bg);
          display: flex;
          flex-direction: column;
          text-decoration: none;
          overflow: hidden;
          transition: background .3s;
        }
        .blog-card:hover { background: var(--bg2); }
        .blog-img-wrap {
          position: relative;
          aspect-ratio: 3/2;
          overflow: hidden;
        }
        .blog-img {
          object-fit: cover;
          transition: transform .7s cubic-bezier(.16,1,.3,1), filter .4s;
          filter: brightness(0.88) contrast(1.06);
        }
        .blog-card:hover .blog-img { transform: scale(1.05); filter: brightness(0.95) contrast(1.04); }
        .blog-img-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(5,6,9,.75) 0%, rgba(5,6,9,.1) 50%, transparent 100%);
        }
        .blog-img-num {
          position: absolute;
          top: 16px;
          left: 16px;
          z-index: 3;
          font-size: 10px;
          letter-spacing: .18em;
        }
        .blog-body {
          padding: 24px;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .blog-card-title {
          font-family: var(--H);
          font-size: 15px;
          font-weight: 700;
          letter-spacing: -.025em;
          line-height: 1.35;
          flex: 1;
        }

        /* ── FINAL CTA ──────────────────── */
        .fcta-section {
          padding: 160px 0;
          border-top: 1px solid var(--border);
        }
        .fcta-label {
          display: flex;
          align-items: center;
          gap: 24px;
          margin-bottom: 48px;
        }
        .fcta-rule { flex: 1; height: 1px; background: var(--border); }
        .fcta-title {
          font-family: var(--H);
          font-size: clamp(56px, 11vw, 160px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.88;
          margin-bottom: 48px;
        }
        .fcta-sub {
          font-size: 17px;
          color: var(--muted);
          line-height: 1.8;
          max-width: 500px;
          margin-bottom: 32px;
        }
        .fcta-actions { display: flex; gap: 14px; flex-wrap: wrap; }

        /* ── RESPONSIVE ─────────────────── */
        @media (max-width: 1000px) {
          .stmt-layout { grid-template-columns: 1fr; }
          .stmt-img-col { display: none; }
          .stmt-text-col { padding: 72px var(--page-px); min-height: auto; }
          .ph-row { grid-template-columns: 80px 1fr; }
          .ph-row-content { grid-template-columns: 1fr; }
          .ph-row-right { border-top: 1px solid var(--border); }
        }
        @media (max-width: 900px) {
          .sv-grid { grid-template-columns: repeat(2, 1fr); }
          .nl-inner { grid-template-columns: 1fr; gap: 36px; padding: 40px 36px; }
          .blog-grid { grid-template-columns: 1fr 1fr; }
          .trow { grid-template-columns: 48px 44px 1fr auto; gap: 20px; }
          .trow-quote { display: none; }
          .stmt-text { font-size: clamp(40px, 11vw, 88px); }
          .fcta-title { font-size: clamp(40px, 11vw, 88px); }
          .blog-section { padding: 72px 0; }
          .fcta-section { padding: 100px 0; }
          .stmt-text-col { padding: 60px var(--page-px); }
          .trow-header { padding: 48px var(--page-px) 36px; }
        }
        @media (max-width: 768px) {
          .disc-row { grid-template-columns: 64px 1fr auto; gap: 20px; padding: 24px var(--page-px); }
          .disc-desc { display: none; }
        }
        @media (max-width: 640px) {
          .sv-grid { grid-template-columns: 1fr 1fr; }
          .nl-inner { padding: 32px 24px; }
          .ph-row { grid-template-columns: 1fr; }
          .ph-row-num { display: none; }
          .ph-row-content { grid-template-columns: 1fr; }
          .stmt-actions, .fcta-actions { flex-direction: column; align-items: flex-start; }
          .blog-grid { grid-template-columns: 1fr; }
          .blog-section { padding: 56px 0; }
          .fcta-section { padding: 80px 0; }
          .stmt-text-col { padding: 48px var(--page-px); }
          .stmt-text  { font-size: clamp(40px, 14vw, 80px); margin-bottom: 32px; }
          .stmt-sub   { font-size: 14px; }
          .fcta-title { font-size: clamp(36px, 14vw, 80px); margin-bottom: 32px; }
          .fcta-sub   { font-size: 15px; }
          .blog-header { margin-bottom: 36px; }
          .ph-row-left, .ph-row-right { padding: 28px var(--page-px); }
          .ph-eyebrow { padding: 28px var(--page-px); }
        }
        @media (max-width: 480px) {
          .disc-row { grid-template-columns: 44px 1fr auto; gap: 12px; }
          .trow { grid-template-columns: 44px 1fr auto; gap: 12px; }
          .trow-idx { display: none; }
          .trow-quote { display: none; }
          .blog-body { padding: 16px; }
          .ph-title { font-size: clamp(22px, 6vw, 36px); }
        }
      `}</style>
    </>
  )
}

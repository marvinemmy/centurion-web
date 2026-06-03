import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { getTranslations, getMessages } from 'next-intl/server'
import HomeHero from '@/components/HomeHero'
import ClipReveal from '@/components/ClipReveal'
import AnimatedText from '@/components/AnimatedText'
import AnimatedCounter from '@/components/AnimatedCounter'
import NewsletterForm from '@/components/NewsletterForm'
import SplitWipe from '@/components/SplitWipe'
import { getPosts, getCourses, getCourseImageUrl, categorizeCourseName, stripHtml } from '@/lib/wordpress'
import { IMG } from '@/lib/storage'
import { getCourseListCached } from '@/lib/lms'
import { getSiteStats } from '@/lib/site-stats'
import { getAllPodcastSeries } from '@/lib/podcasts'
import PodcastPlayer from '@/components/PodcastPlayer'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteStats()
  return {
    title: 'Marcus Vance — Build Skills That Generate Income',
    description: `${s.studentCount.toLocaleString('en-US')}+ entrepreneurs trained. ${s.courseCount} premium courses in digital marketing, funnels, online business. Proven results.`,
  }
}

export default async function HomePage() {
  const [supabaseCourses, wpCourses, posts, stats, messages, tStmt, tTestimonials, tBlog, tCta, tModules, tStats, tNl, tPod, podSeries] = await Promise.all([
    getCourseListCached().catch(() => []),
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
    getTranslations('podcastHome'),
    getAllPodcastSeries().catch(() => []),
  ])

  const podFeatured = podSeries[0] ?? null
  const podPreviewEps = podFeatured?.episodes.slice(0, 4) ?? []
  const podTotalEpisodes = podSeries.reduce((a, s) => a + s.episode_count, 0)
  const podTotalDurSec = podSeries.reduce((a, s) => a + s.episodes.reduce((b, e) => b + (e.duration_sec ?? 0), 0), 0)
  const podTotalHours = Math.floor(podTotalDurSec / 3600)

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
        const wpThumb  = wpCourse?._embedded?.['wp:featuredmedia']?.[0]?.source_url
          ?? (c.wp_id != null ? getCourseImageUrl(c.wp_id) : null)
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
    { key: 'marketing', label: 'MARKETING',  num: '001', desc: tModules('disc001') },
    { key: 'funnels',   label: 'FUNNELS',    num: '002', desc: tModules('disc002') },
    { key: 'business',  label: 'BUSINESS',   num: '003', desc: tModules('disc003') },
    { key: 'content',   label: 'CONTENT',    num: '004', desc: tModules('disc004') },
    { key: 'mindset',   label: 'MINDSET',    num: '005', desc: tModules('disc005') },
  ]

  const testimonials = [
    { q: "In 3 months I quit my job. I generated $11,000 applying exactly what Marcus teaches in the funnel module.", n: 'Jordan M.', role: 'Ex-employee → Entrepreneur', badge: '+$11k/mo', init: 'JM', study: '01.03' },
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
          {['CENTURION NETWORK', 'P2P INTELLIGENCE', 'ELISE AI', '18 AGENTS', 'COURSES', 'PODCASTS', 'DISTRIBUTED NODES', 'OFFLINE-READY', 'ALL PLATFORMS', 'SOVEREIGN SYSTEM'].flatMap((t, i) => [
            <span key={`a-${i}`} className="marquee-item">{t} <span className="dot">·</span></span>,
          ])}
          {['CENTURION NETWORK', 'P2P INTELLIGENCE', 'ELISE AI', '18 AGENTS', 'COURSES', 'PODCASTS', 'DISTRIBUTED NODES', 'OFFLINE-READY', 'ALL PLATFORMS', 'SOVEREIGN SYSTEM'].map((t, i) => (
            <span key={`b-${i}`} className="marquee-item">{t} <span className="dot">·</span></span>
          ))}
        </div>
      </div>

      {/* Featured courses removed — LMS is in the app */}

      {/* ── STATEMENT FULL-BLEED ─────────── */}
      <section className="stmt-section">
        <div className="stmt-bg" />

        {/* Full-bleed split layout */}
        <div className="stmt-layout">
          {/* Left: image panel */}
          <SplitWipe className="stmt-img-col" speed={1.3} delay={0.1} start="top 85%">
            <div className="stmt-img-inner">
              <Image
                src={IMG.stmtVisual}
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
                <Link href="/download" className="btn-gold" style={{ fontSize: '14px', padding: '16px 36px' }}>
                  Download App
                </Link>
                <Link href="/about" className="btn-outline" style={{ fontSize: '13px', padding: '16px 32px' }}>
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
            <span className="cat-num">{tModules('methodLabel')}</span>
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

      {/* ── INTELLIGENCE STRIP ──────────── */}
      <ClipReveal direction="fade">
        <Link href="/intelligence" className="intel-strip">
          <div className="intel-live">
            <span className="intel-dot" />
            <span className="cat-num">LIVE — 18 AI AGENTS OPERATIONAL</span>
          </div>
          <div className="intel-rule" />
          <p className="intel-copy">
            This site, these courses, this system — designed, deployed and operated by artificial intelligence.
          </p>
          <div className="intel-rule" />
          <span className="intel-cta">
            Discover ELISE Intelligence&nbsp;&nbsp;→
          </span>
        </Link>
      </ClipReveal>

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
              <Link href="/download" className="disc-row">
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
            <Link href="/download" className="btn-text">Download App →</Link>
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
                const imgSrc = wpImg || IMG.blogFallbacks[i] || IMG.blogFallbacks[0]
                return (
                  <ClipReveal key={post.id} direction="up" delay={i * 0.08}>
                    <Link href={`/blog/${post.slug}`} className="blog-card">
                      <SplitWipe className="blog-img-wrap" speed={1.0} delay={i * 0.08} start="top 92%">
                        <Image
                          src={imgSrc}
                          alt={post.title.rendered}
                          fill
                          sizes="(max-width:900px) 100vw, 33vw"
                          className="blog-img"
                        />
                        <div className="blog-img-overlay" />
                        <span className="blog-img-num cat-num">0{i + 1}</span>
                      </SplitWipe>
                      <div className="blog-body">
                        <span className="cat-num">
                          {new Date(post.date).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                        <h3 className="blog-card-title" dangerouslySetInnerHTML={{ __html: post.title.rendered }} />
                        <span className="btn-text" style={{ fontSize: 10 }}>{tBlog('readArticle')}</span>
                      </div>
                    </Link>
                  </ClipReveal>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── PODCAST ─────────────────────── */}
      <section className="phome-section">
        <div className="phome-eyebrow">
          <ClipReveal direction="fade">
            <span className="cat-num">{tPod('eyebrow')}</span>
          </ClipReveal>
          <div className="phome-rule" />
          <ClipReveal direction="fade" delay={0.1}>
            <span className="cat-num phome-eyebrow-stats">
              {podSeries.length > 0 ? `${podSeries.length} series · ${podTotalEpisodes} episodes` : tPod('includedBadge')}
            </span>
          </ClipReveal>
        </div>

        <div className="container">
          <div className="phome-grid">
            {/* Left: text — always visible */}
            <div className="phome-text">
              <ClipReveal direction="up">
                <span className="cat-num" style={{ display: 'block', marginBottom: 20 }}>{tPod('label')}</span>
                <h2 className="phome-title">
                  {tPod('title')}<br />
                  <em className="grad-text" style={{ fontStyle: 'normal' }}>{tPod('titleEm')}</em>
                </h2>
              </ClipReveal>
              <ClipReveal direction="fade" delay={0.15}>
                <p className="phome-sub">{tPod('sub')}</p>
              </ClipReveal>
              <ClipReveal direction="up" delay={0.1}>
                <div className="phome-stats">
                  {podSeries.length > 0 ? (
                    <>
                      <div className="phome-stat">
                        <span className="phome-stat-n grad-text">{podSeries.length}</span>
                        <span className="phome-stat-l">{tPod('statSeries')}</span>
                      </div>
                      <div className="phome-stat">
                        <span className="phome-stat-n grad-text">{podTotalEpisodes}</span>
                        <span className="phome-stat-l">{tPod('statEpisodes')}</span>
                      </div>
                      {podTotalHours > 0 && (
                        <div className="phome-stat">
                          <span className="phome-stat-n grad-text">{podTotalHours}h+</span>
                          <span className="phome-stat-l">{tPod('statHours')}</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      {(['check1', 'check2', 'check3'] as const).map((k, idx) => (
                        <div key={k} className="phome-stat">
                          <span className="phome-stat-n grad-text">00{idx + 1}</span>
                          <span className="phome-stat-l">{tPod(k).split(' ')[0]}</span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </ClipReveal>
              <ClipReveal direction="fade" delay={0.25}>
                <div className="phome-included-list">
                  {(['check1', 'check2', 'check3', 'check4'] as const).map(k => (
                    <div key={k} className="phome-included-item">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <circle cx="6" cy="6" r="5.5" stroke="var(--gold2)" strokeWidth="1"/>
                        <polyline points="3.5,6 5.2,7.8 8.5,4.5" stroke="var(--gold2)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                      </svg>
                      <span>{tPod(k)}</span>
                    </div>
                  ))}
                </div>
                <div className="phome-badge">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--gold2)" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  {tPod('memberBadge')}
                </div>
                <div className="phome-actions">
                  <Link href="/download" className="btn-gold" style={{ fontSize: 14 }}>Download App</Link>
                  <Link href="/about" className="btn-outline" style={{ fontSize: 13 }}>{tPod('cta2')}</Link>
                </div>
              </ClipReveal>
            </div>

            {/* Right: player if data, placeholder if not */}
            <ClipReveal direction="up" delay={0.12}>
              {podFeatured ? (
                <PodcastPlayer
                  episodes={podPreviewEps}
                  artworkUrl={podFeatured.artwork_url}
                  seriesTitle={podFeatured.series_title}
                  previewMode={true}
                />
              ) : (
                <div className="phome-placeholder glass-card">
                  <div className="phome-placeholder-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--gold2)" strokeWidth="1.2">
                      <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                    </svg>
                  </div>
                  <span className="cat-num" style={{ color: 'var(--gold2)', marginBottom: 12, display: 'block' }}>PODCAST LIBRARY</span>
                  <h3 className="phome-placeholder-title">{tPod('placeholderTitle')}</h3>
                  <p className="phome-placeholder-sub">{tPod('placeholderSub')}</p>
                  <div className="phome-placeholder-topics">
                    {['Marketing', 'Funnels', 'Mindset', 'Business', 'Content'].map(topic => (
                      <span key={topic} className="phome-topic-pill">{topic}</span>
                    ))}
                  </div>
                  <Link href="/download" className="btn-gold" style={{ fontSize: 13, marginTop: 24, display: 'inline-flex' }}>
                    {tPod('previewCta')}
                  </Link>
                </div>
              )}
            </ClipReveal>
          </div>

          {/* Series cards — only if data */}
          {podSeries.length > 1 && (
            <div className="phome-series-wrap">
              <div className="phome-series-header">
                <ClipReveal direction="fade">
                  <span className="cat-num">{tPod('allSeriesLabel')} — {podSeries.length} {tPod('showsSuffix')}</span>
                </ClipReveal>
                <Link href="/download" className="btn-text">{tPod('seeAll')}</Link>
              </div>
              <div className="phome-series-grid">
                {podSeries.slice(0, 3).map((s, i) => (
                  <ClipReveal key={s.series_title} direction="up" delay={i * 0.07}>
                    <Link href={`/podcasts/${s.slug_prefix}-ep1`} className="phome-series-card glass-card">
                      <div className="phome-card-art">
                        {s.artwork_url ? (
                          <Image src={s.artwork_url} alt={s.series_title} width={72} height={72} />
                        ) : (
                          <div className="phome-card-art-ph">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--border2)" strokeWidth="1.5">
                              <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="phome-card-info">
                        {s.category && <span className="cat-num phome-card-cat">{s.category}</span>}
                        <h3 className="phome-card-title">{s.series_title}</h3>
                        <div className="phome-card-meta">
                          <span className="cat-num">{s.episode_count} episode{s.episode_count !== 1 ? 's' : ''}</span>
                          <span className="phome-card-arrow">→</span>
                        </div>
                      </div>
                    </Link>
                  </ClipReveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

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

      {/* ── APP DOWNLOAD ─────────────────── */}
      <section className="app-section">
        <div className="container">
          <div className="app-inner">
            <div className="app-text">
              <ClipReveal direction="up">
                <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>CENTURION APP — iOS · ANDROID · WINDOWS · macOS</span>
                <h2 className="app-title">
                  Tout dans<br />
                  <em className="grad-text" style={{ fontStyle: 'normal' }}>une app.</em>
                </h2>
              </ClipReveal>
              <ClipReveal direction="fade" delay={0.15}>
                <p className="app-sub">
                  1 000 cours · Podcasts exclusifs · 18 agents IA · Mode hors-ligne · Réseau P2P Centurion
                </p>
              </ClipReveal>
              <ClipReveal direction="fade" delay={0.25}>
                <div className="app-badges">
                  {/* iOS — link to download page */}
                  <a href="/download" className="app-badge app-badge-ios">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                    <div className="app-badge-text">
                      <span className="app-badge-sub">iPhone — ouvre dans Safari</span>
                      <span className="app-badge-name">Ajouter à l'écran</span>
                    </div>
                  </a>
                  {/* Android — APK direct */}
                  <a href="/marcus-vance.apk" className="app-badge app-badge-android">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M3.18 23.76c.38.21.8.24 1.18.09L14.5 12 4.36.15C3.98.0 3.56.03 3.18.24 2.42.68 2 1.52 2 2.5v19c0 .98.42 1.82 1.18 2.26zM16.5 13.5l2.76 2.77-9.35 5.29L16.5 13.5zm2.76-5.77L16.5 10.5 9.91 2.44l9.35 5.29zM21.5 10.5c.83.48 1 1.08 1 1.5s-.17 1.02-1 1.5l-2.5 1.5-3-3 3-3 2.5 1.5z"/></svg>
                    <div className="app-badge-text">
                      <span className="app-badge-sub">Android — APK direct</span>
                      <span className="app-badge-name">Télécharger</span>
                    </div>
                  </a>
                </div>
              </ClipReveal>
            </div>
            <ClipReveal direction="up" delay={0.1}>
              <div className="app-mockup">
                <div className="app-phone">
                  <div className="app-phone-notch" />
                  <div className="app-phone-screen">
                    <div className="app-screen-header">
                      <span className="app-screen-eyebrow">MARCUS VANCE</span>
                      <div className="app-screen-rule" />
                    </div>
                    <div className="app-screen-hero">
                      <span className="app-screen-num">1 000</span>
                      <span className="app-screen-label">COURSES</span>
                    </div>
                    {['Courses', 'Podcasts', 'AI Agents', 'P2P Network', 'ELISE'].map((cat, i) => (
                      <div key={cat} className="app-screen-row" style={{ animationDelay: `${i * 0.1}s` }}>
                        <span className="app-screen-row-num">{String(i+1).padStart(2,'0')}</span>
                        <span className="app-screen-row-cat">{cat}</span>
                        <span className="app-screen-row-count">→</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ClipReveal>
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
              <Link href="/download" className="btn-gold" style={{ fontSize: '15px', padding: '18px 44px' }}>
                Download App
              </Link>
              <Link href="/about" className="btn-outline" style={{ fontSize: '14px', padding: '18px 36px' }}>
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
        /* ── APP DOWNLOAD ─────────────────── */
        .app-section { border-top: 1px solid var(--border); background: var(--bg1); }
        .app-inner { display: grid; grid-template-columns: 1fr auto; gap: 80px; align-items: center; padding: 80px var(--page-px); }
        .app-title { font-family: var(--H); font-size: clamp(40px,5vw,72px); font-weight: 900; letter-spacing: -0.045em; line-height: 1.0; margin-top: 16px; margin-bottom: 24px; }
        .app-sub { font-size: 14px; color: var(--fg2); line-height: 1.7; max-width: 480px; margin-bottom: 32px; }
        .app-badges { display: flex; gap: 16px; flex-wrap: wrap; }
        .app-badge { display: flex; align-items: center; gap: 14px; padding: 14px 20px; background: var(--bg); border: 1px solid var(--border2); border-radius: 14px; text-decoration: none; color: var(--fg); transition: border-color .2s, background .2s; }
        .app-badge:hover { border-color: var(--gold2); background: var(--glass); }
        .app-badge-text { display: flex; flex-direction: column; }
        .app-badge-sub { font-size: 10px; color: var(--muted); letter-spacing: .05em; }
        .app-badge-name { font-size: 15px; font-weight: 700; letter-spacing: -0.3px; }
        /* Phone mockup */
        .app-mockup { display: flex; justify-content: center; }
        .app-phone { width: 260px; height: 520px; background: var(--bg); border-radius: 36px; border: 1.5px solid var(--border2); overflow: hidden; position: relative; box-shadow: 0 40px 80px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.06); }
        .app-phone-notch { position: absolute; top: 0; left: 50%; transform: translateX(-50%); width: 100px; height: 28px; background: var(--bg); border-radius: 0 0 16px 16px; z-index: 10; border: 1px solid var(--border); border-top: none; }
        .app-phone-screen { padding: 44px 20px 20px; height: 100%; display: flex; flex-direction: column; gap: 8px; }
        .app-screen-header { display: flex; align-items: center; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--border); }
        .app-screen-eyebrow { font-size: 8px; font-weight: 700; letter-spacing: 3px; color: var(--gold2); }
        .app-screen-rule { flex: 1; height: 1px; background: var(--border); }
        .app-screen-hero { text-align: center; padding: 16px 0; }
        .app-screen-num { display: block; font-family: var(--MONO); font-size: 42px; font-weight: 900; color: var(--gold2); letter-spacing: -2px; line-height: 1; }
        .app-screen-label { font-size: 8px; font-weight: 700; letter-spacing: 3px; color: var(--muted); }
        .app-screen-row { display: flex; align-items: center; gap: 10px; padding: 8px 12px; background: var(--bg1); border-radius: 8px; border: 1px solid var(--border); }
        .app-screen-row-num { font-family: var(--MONO); font-size: 10px; color: var(--muted); width: 20px; }
        .app-screen-row-cat { flex: 1; font-size: 11px; font-weight: 700; color: var(--fg); }
        .app-screen-row-count { font-size: 9px; color: var(--gold2); font-weight: 600; }
        @media (max-width: 900px) {
          .app-inner { grid-template-columns: 1fr; gap: 48px; }
          .app-mockup { display: none; }
        }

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

        /* ── PODCAST (HOME) ─────────────── */
        .phome-section {
          border-top: 1px solid var(--border);
          padding-bottom: 100px;
          background: radial-gradient(ellipse 70% 50% at 50% 0%, rgba(196,150,58,0.05) 0%, transparent 65%);
          scroll-margin-top: 80px;
        }
        .phome-eyebrow {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 40px var(--page-px);
          border-bottom: 1px solid var(--border);
          margin-bottom: 72px;
        }
        .phome-rule { flex: 1; height: 1px; background: var(--border); }
        .phome-eyebrow-stats { color: var(--muted); white-space: nowrap; }
        .phome-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 80px;
          align-items: start;
          margin-bottom: 72px;
        }
        .phome-text { display: flex; flex-direction: column; }
        .phome-title {
          font-family: var(--H);
          font-size: clamp(36px, 5.5vw, 80px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 0.92;
          margin-bottom: 24px;
        }
        .phome-sub {
          font-size: 15px;
          color: var(--muted);
          line-height: 1.8;
          max-width: 440px;
          margin-bottom: 32px;
        }
        .phome-stats {
          display: flex;
          gap: 40px;
          padding: 24px 0;
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
          margin-bottom: 28px;
        }
        .phome-stat { display: flex; flex-direction: column; gap: 4px; }
        .phome-stat-n {
          font-family: var(--H);
          font-size: clamp(24px, 3vw, 40px);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1;
        }
        .phome-stat-l { font-size: 11px; color: var(--muted); }
        .phome-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--gold2);
          background: rgba(196,150,58,.06);
          border: 1px solid rgba(196,150,58,.18);
          padding: 6px 14px;
          border-radius: 100px;
          margin-bottom: 24px;
          width: fit-content;
          text-transform: uppercase;
        }
        .phome-actions { display: flex; gap: 12px; flex-wrap: wrap; }
        .phome-included-list { display:flex;flex-direction:column;gap:10px;margin-bottom:28px; }
        .phome-included-item { display:flex;align-items:center;gap:10px;font-size:13px;color:var(--fg2); }
        .phome-placeholder { display:flex;flex-direction:column;align-items:flex-start;padding:40px;min-height:320px;justify-content:center;background:radial-gradient(ellipse 80% 60% at 50% 100%,rgba(196,150,58,.06) 0%,transparent 70%); }
        .phome-placeholder-icon { width:72px;height:72px;border-radius:50%;background:rgba(196,150,58,.08);border:1px solid rgba(196,150,58,.2);display:flex;align-items:center;justify-content:center;margin-bottom:24px; }
        .phome-placeholder-title { font-family:var(--H);font-size:clamp(22px,3vw,36px);font-weight:900;letter-spacing:-.04em;line-height:1.1;margin-bottom:12px; }
        .phome-placeholder-sub { font-size:14px;color:var(--muted);line-height:1.7;max-width:380px;margin-bottom:20px; }
        .phome-placeholder-topics { display:flex;flex-wrap:wrap;gap:8px; }
        .phome-topic-pill { font-family:var(--MONO);font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);border:1px solid var(--border);border-radius:100px;padding:4px 12px; }
        .phome-series-wrap { border-top: 1px solid var(--border); padding-top: 48px; }
        .phome-series-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }
        .phome-series-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .phome-series-card {
          display: flex;
          gap: 18px;
          padding: 20px;
          text-decoration: none;
          color: inherit;
          transition: border-color .25s;
        }
        .phome-series-card:hover { border-color: rgba(196,150,58,.3); }
        .phome-card-art {
          flex-shrink: 0;
          width: 72px;
          height: 72px;
          border-radius: 10px;
          overflow: hidden;
          border: 1px solid var(--border);
        }
        .phome-card-art img { width: 100%; height: 100%; object-fit: cover; }
        .phome-card-art-ph {
          width: 100%;
          height: 100%;
          background: var(--glass);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .phome-card-info { flex: 1; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
        .phome-card-cat { font-size: 8px; letter-spacing: .1em; color: var(--gold2); }
        .phome-card-title {
          font-family: var(--H);
          font-size: 13px;
          font-weight: 800;
          letter-spacing: -.02em;
          line-height: 1.3;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .phome-card-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 10px;
          color: var(--muted);
          margin-top: auto;
          padding-top: 8px;
          border-top: 1px solid var(--border);
        }
        .phome-card-arrow { color: var(--gold2); transition: transform .2s; }
        .phome-series-card:hover .phome-card-arrow { transform: translateX(4px); }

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

        /* ── INTELLIGENCE STRIP ─────────── */
        .intel-strip {
          display: flex;
          align-items: center;
          gap: 28px;
          padding: 22px var(--page-px);
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
          background: var(--bg1);
          text-decoration: none;
          color: inherit;
          transition: background .25s;
          cursor: pointer;
        }
        .intel-strip:hover { background: var(--glass); }
        .intel-strip:hover .intel-cta { color: var(--gold2); }
        .intel-strip:hover .intel-dot { animation-duration: .8s; }
        .intel-live {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .intel-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--gold2);
          flex-shrink: 0;
          animation: intel-pulse 2.4s ease-in-out infinite;
        }
        @keyframes intel-pulse {
          0%, 100% { opacity: 1;   transform: scale(1); }
          50%       { opacity: .35; transform: scale(.75); }
        }
        .intel-rule { flex: 1; height: 1px; background: var(--border); }
        .intel-copy {
          font-size: 13px;
          color: var(--muted);
          white-space: nowrap;
          flex-shrink: 0;
          margin: 0;
        }
        .intel-cta {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--border2);
          white-space: nowrap;
          flex-shrink: 0;
          transition: color .2s;
        }
        @media (max-width: 900px) { .intel-copy { display: none; } }
        @media (max-width: 600px) { .intel-live .cat-num { display: none; } }

        /* ── RESPONSIVE ─────────────────── */
        @media (max-width: 1000px) {
          .stmt-layout { grid-template-columns: 1fr; }
          .stmt-img-col { display: none; }
          .stmt-text-col { padding: 72px var(--page-px); min-height: auto; }
          .ph-row { grid-template-columns: 80px 1fr; }
          .ph-row-content { grid-template-columns: 1fr; }
          .ph-row-right { border-top: 1px solid var(--border); }
          .phome-grid { grid-template-columns: 1fr; gap: 48px; }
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
          .phome-series-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 640px) {
          .sv-grid { grid-template-columns: 1fr 1fr; }
          .phome-series-grid { grid-template-columns: 1fr; }
          .phome-eyebrow-stats { display: none; }
          .phome-eyebrow { margin-bottom: 48px; }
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

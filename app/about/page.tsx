import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import ClipReveal from '@/components/ClipReveal'
import AnimatedText from '@/components/AnimatedText'
import { IMG } from '@/lib/storage'
import SplitWipe from '@/components/SplitWipe'
import { getSiteStats } from '@/lib/site-stats'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteStats()
  return {
    title: 'About — Marcus Vance',
    description: `The story behind Marcus Vance — from zero to ${s.studentCount.toLocaleString('en-US')}+ entrepreneurs trained. The method, the mission, the man behind the courses.`,
  }
}

const values = [
  { num: '01', title: 'Execution over theory', desc: 'Every course produces a concrete output before the final module. No theory without immediate application.' },
  { num: '02', title: 'Measurable results', desc: 'Revenue, leads, conversions — if it cannot be measured, it does not go in a course. Every concept has a metric.' },
  { num: '03', title: 'Zero compromise on quality', desc: 'Every course took months to produce. Standards are non-negotiable — students deserve the best.' },
  { num: '04', title: 'Access for everyone', desc: 'The knowledge that built multi-million dollar businesses should not be locked behind $30k masterminds.' },
]

export default async function AboutPage() {
  const stats = await getSiteStats()

  const milestones = [
    { year: '2014', event: 'First online business — $0 in revenue. Learned everything the hard way.' },
    { year: '2016', event: 'Cracked digital advertising. First $10k/month online. Started documenting the system.' },
    { year: '2018', event: 'Built and sold first e-commerce business. Pivoted to education.' },
    { year: '2020', event: 'First course launched. 300 students in 30 days. The method was proven.' },
    { year: '2022', event: 'Expanded to 50 courses across 5 disciplines. 5,000+ students trained.' },
    { year: '2026', event: `${stats.courseCount} courses. ${stats.studentCount.toLocaleString('en-US')}+ entrepreneurs. The platform is the mission.` },
  ]
  return (
    <>
      {/* ── HERO ─────────────────────── */}
      <section className="ab-hero">
        <div className="ab-hero-inner container">
          <div className="ab-hero-text">
            <ClipReveal direction="fade">
              <span className="cat-num" style={{ display: 'block', marginBottom: 24 }}>
                ABOUT — MARCUS VANCE
              </span>
            </ClipReveal>
            <AnimatedText
              html='THE SYSTEM<br>BUILDER.'
              as="h1"
              className="ab-h1"
              by="chars"
              stagger={0.016}
              triggerStart="top 95%"
            />
            <ClipReveal direction="fade" delay={0.3}>
              <p className="ab-hero-sub">
                From broke and confused to building systems that generate income.
                Everything I learned — turned into {stats.courseCount} courses you can start today.
              </p>
            </ClipReveal>
          </div>
          <SplitWipe className="ab-hero-img" speed={1.3} delay={0.1} start="top 95%">
            <Image
              src={IMG.stmtVisual}
              alt="Marcus Vance"
              fill
              sizes="(max-width:900px) 100vw, 50vw"
              className="ab-photo"
              priority
            />
            <div className="ab-photo-overlay" />
            <div className="ab-photo-tag">
              <span className="cat-num">MARCUS VANCE — 2026</span>
            </div>
          </SplitWipe>
        </div>
      </section>

      {/* ── STATS BAR ─────────────────── */}
      <section className="ab-stats">
        {[
          { n: `${stats.studentCount.toLocaleString('en-US')}+`, l: 'Entrepreneurs trained' },
          { n: `${stats.courseCount}`,                            l: 'Premium courses' },
          { n: `${stats.rating}/5`,                               l: 'Average rating' },
          { n: '6',                                               l: 'Years of execution' },
        ].map((s, i) => (
          <div key={i} className="ab-stat">
            <div className="ab-stat-n grad-text">{s.n}</div>
            <div className="ab-stat-l">{s.l}</div>
          </div>
        ))}
      </section>

      {/* ── STATEMENT ─────────────────── */}
      <section className="ab-stmt container">
        <ClipReveal direction="fade">
          <span className="cat-num" style={{ display: 'block', marginBottom: 32 }}>THE STORY</span>
        </ClipReveal>
        <div className="ab-stmt-grid">
          <AnimatedText
            html='I failed<br>before I won.'
            as="h2"
            className="ab-stmt-h2"
            by="words"
            stagger={0.07}
            triggerStart="top 85%"
          />
          <ClipReveal direction="fade" delay={0.2}>
            <div className="ab-stmt-text">
              <p>
                I started with nothing. No network, no capital, no mentor. Just a laptop and the obsessive belief that business could be learned — if someone would just explain it clearly.
              </p>
              <p>
                For two years I bought every course, joined every mastermind, consumed every piece of content I could find. Most of it was vague, theoretical, or designed to sell you the next thing.
              </p>
              <p>
                So I reverse-engineered what actually worked. I tested it. Measured it. Built systems around it. And when those systems started producing results — real revenue, real clients, real freedom — I knew I had something worth sharing.
              </p>
              <p>
                That&rsquo;s what Marcus Vance is. Not a guru selling dreams. A library of battle-tested systems, built by someone who learned the hard way, and documented so you don&rsquo;t have to.
              </p>
            </div>
          </ClipReveal>
        </div>
      </section>

      {/* ── TIMELINE ──────────────────── */}
      <section className="ab-timeline">
        <div className="container">
          <ClipReveal direction="left">
            <div className="ab-timeline-head">
              <span className="cat-num">TIMELINE — THE JOURNEY</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            </div>
          </ClipReveal>
          {milestones.map((m, i) => (
            <ClipReveal key={i} direction="fade" delay={i * 0.05}>
              <div className="ab-mile">
                <span className="ab-mile-year">{m.year}</span>
                <div className="ab-mile-dot" />
                <p className="ab-mile-event">{m.event}</p>
              </div>
            </ClipReveal>
          ))}
        </div>
      </section>

      {/* ── VALUES ────────────────────── */}
      <section className="ab-values container">
        <ClipReveal direction="up">
          <span className="cat-num" style={{ display: 'block', marginBottom: 16 }}>PRINCIPLES — THE METHOD</span>
          <h2 className="ab-values-h2">
            How every course<br />
            <em className="grad-text" style={{ fontStyle: 'normal' }}>is built.</em>
          </h2>
        </ClipReveal>
        <div className="ab-values-grid">
          {values.map((v, i) => (
            <ClipReveal key={i} direction="up" delay={i * 0.08}>
              <div className="ab-val-card">
                <span className="ab-val-num">{v.num}</span>
                <h3 className="ab-val-title">{v.title}</h3>
                <p className="ab-val-desc">{v.desc}</p>
              </div>
            </ClipReveal>
          ))}
        </div>
      </section>

      {/* ── CTA ───────────────────────── */}
      <section className="ab-cta container">
        <ClipReveal direction="fade">
          <div className="ab-cta-inner">
            <span className="cat-num" style={{ display: 'block', marginBottom: 20 }}>MARCUS VANCE — 2026</span>
            <h2 className="ab-cta-h2">
              Stop studying.<br />
              <em className="grad-text" style={{ fontStyle: 'normal' }}>Start building.</em>
            </h2>
            <p className="ab-cta-sub">
              Everything I know is in those {stats.courseCount} courses. The only variable left is you.
            </p>
            <div className="ab-cta-btns">
              <Link href="/courses" className="btn-gold" style={{ fontSize: '15px', padding: '17px 40px' }}>
                Browse all courses →
              </Link>
              <Link href="/pricing" className="btn-outline" style={{ fontSize: '14px', padding: '17px 36px' }}>
                View pricing
              </Link>
            </div>
          </div>
        </ClipReveal>
      </section>

      <style>{`
        /* ── HERO ── */
        .ab-hero {
          padding-top: var(--nav-h);
          border-bottom: 1px solid var(--border);
          overflow: hidden;
        }
        .ab-hero-inner {
          display: grid;
          grid-template-columns: 1fr 1fr;
          min-height: calc(100vh - var(--nav-h));
        }
        .ab-hero-text {
          padding: 80px var(--page-px) 80px 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          border-right: 1px solid var(--border);
        }
        .ab-h1 {
          font-family: var(--H);
          font-size: clamp(40px, 6.5vw, 88px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.88;
          margin-bottom: 32px;
        }
        .ab-hero-sub {
          font-size: clamp(15px, 1.6vw, 18px);
          color: var(--muted);
          line-height: 1.75;
          max-width: 480px;
        }
        .ab-hero-img {
          position: relative;
          min-height: 60vh;
        }
        .ab-photo {
          object-fit: cover;
          object-position: center top;
          filter: brightness(0.88) contrast(1.06);
        }
        .ab-photo-overlay {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(to right, rgba(5,6,9,.35) 0%, transparent 50%),
            linear-gradient(to top, rgba(5,6,9,.55) 0%, transparent 40%);
        }
        .ab-photo-tag {
          position: absolute;
          bottom: 32px;
          left: 32px;
          background: rgba(5,6,9,.75);
          border: 1px solid var(--border2);
          border-radius: 8px;
          padding: 10px 18px;
          backdrop-filter: blur(12px);
        }

        /* ── STATS ── */
        .ab-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          border-bottom: 1px solid var(--border);
        }
        .ab-stat {
          padding: 40px var(--page-px);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .ab-stat:last-child { border-right: none; }
        .ab-stat-n {
          font-family: var(--H);
          font-size: clamp(28px, 3.5vw, 48px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 1;
        }
        .ab-stat-l {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .14em;
          color: var(--muted);
          text-transform: uppercase;
        }

        /* ── STATEMENT ── */
        .ab-stmt {
          padding: 100px 0;
          border-bottom: 1px solid var(--border);
        }
        .ab-stmt-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 60px;
          align-items: start;
          margin-top: 40px;
        }
        .ab-stmt-h2 {
          font-family: var(--H);
          font-size: clamp(40px, 5.5vw, 80px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 0.95;
          position: sticky;
          top: calc(var(--nav-h) + 40px);
        }
        .ab-stmt-text p {
          font-size: 16px;
          color: var(--muted);
          line-height: 1.85;
          margin-bottom: 20px;
        }
        .ab-stmt-text p:last-child { margin-bottom: 0; }

        /* ── TIMELINE ── */
        .ab-timeline {
          padding: 80px 0;
          border-bottom: 1px solid var(--border);
          background: var(--bg1);
        }
        .ab-timeline-head {
          display: flex;
          align-items: center;
          gap: 24px;
          margin-bottom: 0;
          padding-bottom: 0;
        }
        .ab-mile {
          display: grid;
          grid-template-columns: 80px 24px 1fr;
          align-items: center;
          gap: 24px;
          padding: 28px 0;
          border-bottom: 1px solid var(--border);
        }
        .ab-mile:first-of-type { border-top: 1px solid var(--border); margin-top: 32px; }
        .ab-mile-year {
          font-family: var(--MONO);
          font-size: 11px;
          letter-spacing: .14em;
          color: var(--gold2);
        }
        .ab-mile-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--gold);
          justify-self: center;
        }
        .ab-mile-event {
          font-size: 15px;
          color: var(--fg2);
          line-height: 1.65;
        }

        /* ── VALUES ── */
        .ab-values {
          padding: 100px 0;
          border-bottom: 1px solid var(--border);
        }
        .ab-values-h2 {
          font-family: var(--H);
          font-size: clamp(36px, 5vw, 68px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          margin: 16px 0 60px;
        }
        .ab-values-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1px;
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
          background: var(--border);
        }
        .ab-val-card {
          background: var(--bg);
          padding: 36px 28px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          transition: background .3s;
        }
        .ab-val-card:hover { background: var(--bg2); }
        .ab-val-num {
          font-family: var(--MONO);
          font-size: clamp(40px, 4vw, 60px);
          font-weight: 400;
          color: var(--border2);
          letter-spacing: -.04em;
          line-height: 1;
        }
        .ab-val-title {
          font-family: var(--H);
          font-size: clamp(14px, 1.3vw, 18px);
          font-weight: 800;
          letter-spacing: -.03em;
          line-height: 1.2;
        }
        .ab-val-desc {
          font-size: 13px;
          color: var(--muted);
          line-height: 1.75;
        }

        /* ── CTA ── */
        .ab-cta {
          padding: 120px 0;
        }
        .ab-cta-inner {
          max-width: 700px;
        }
        .ab-cta-h2 {
          font-family: var(--H);
          font-size: clamp(48px, 7vw, 96px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.9;
          margin-bottom: 24px;
        }
        .ab-cta-sub {
          font-size: 17px;
          color: var(--muted);
          line-height: 1.75;
          margin-bottom: 36px;
          max-width: 480px;
        }
        .ab-cta-btns { display: flex; gap: 14px; flex-wrap: wrap; }

        /* ── RESPONSIVE ── */
        @media (max-width: 1100px) {
          .ab-values-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 900px) {
          .ab-hero-inner { grid-template-columns: 1fr; min-height: auto; }
          .ab-hero-text { padding: 60px 0; border-right: none; }
          .ab-hero-img { min-height: 55vw; }
          .ab-stats { grid-template-columns: repeat(2, 1fr); }
          .ab-stat:nth-child(2) { border-right: none; }
          .ab-stmt-grid { grid-template-columns: 1fr; gap: 40px; }
          .ab-stmt-h2 { position: static; }
          .ab-stmt { padding: 72px 0; }
          .ab-values { padding: 72px 0; }
          .ab-cta { padding: 80px 0; }
        }
        @media (max-width: 640px) {
          .ab-values-grid { grid-template-columns: 1fr; }
          .ab-stats { grid-template-columns: repeat(2, 1fr); }
          .ab-mile { grid-template-columns: 60px 16px 1fr; gap: 16px; }
          .ab-cta-btns { flex-direction: column; }
        }
        @media (max-width: 480px) {
          .ab-stats { grid-template-columns: 1fr 1fr; }
        }
      `}</style>
    </>
  )
}

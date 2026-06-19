import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { IMG } from '@/lib/storage'
import { getSiteStats, type SiteStats } from '@/lib/site-stats'
import FunnelHero from '@/components/funnel/FunnelHero'
import FunnelProblem from '@/components/funnel/FunnelProblem'
import FunnelBenefits from '@/components/funnel/FunnelBenefits'
import FunnelHowItWorks from '@/components/funnel/FunnelHowItWorks'
import FunnelProof from '@/components/funnel/FunnelProof'
import FunnelCTA from '@/components/funnel/FunnelCTA'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Marcus Vance — 877 Courses. Podcasts. AI Coaching. One App.',
  description:
    '12,400+ entrepreneurs trained. Download Marcus Vance free: 877 premium courses, exclusive podcasts, AI-powered coaching, and offline mode. Android APK — no App Store needed.',
}

const APK_URL = 'https://marcus-vance-api.onrender.com/download/marcus-vance-latest.apk'

export default async function HomePage() {
  const stats = await getSiteStats().catch((): SiteStats => ({
    courseCount: 877,
    disciplineCount: 5,
    studentCount: 12354,
    affiliateCount: 200,
    monthlyPrice: 47,
    lifetimePrice: 597,
    commissionRate: 40,
    cookieDays: 30,
    holdDays: 30,
    rating: 4.9,
    satisfactionPct: 98,
    results90dayPct: 73,
  }))

  return (
    <>
      {/* ── 1. HERO ───────────────────────────────────── */}
      <FunnelHero stats={stats} apkUrl={APK_URL} />

      {/* ── 2. SOCIAL PROOF BAR ──────────────────────── */}
      <FunnelProofBar stats={stats} />

      {/* ── 3. PROBLEM ───────────────────────────────── */}
      <FunnelProblem />

      {/* ── 4. SOLUTION / BENEFITS ───────────────────── */}
      <FunnelBenefits apkUrl={APK_URL} />

      {/* ── 5. HOW IT WORKS ──────────────────────────── */}
      <FunnelHowItWorks apkUrl={APK_URL} />

      {/* ── 6. SOCIAL PROOF / TESTIMONIALS ───────────── */}
      <FunnelProof stats={stats} />

      {/* ── 7. MARCUS STATEMENT ──────────────────────── */}
      <FunnelStatement />

      {/* ── 8. FINAL CTA ─────────────────────────────── */}
      <FunnelCTA apkUrl={APK_URL} stats={stats} />
    </>
  )
}

/* ─────────────────────────────────────────────────────── */
/* INLINE SERVER COMPONENTS (no client deps needed)        */
/* ─────────────────────────────────────────────────────── */

function FunnelProofBar({ stats }: { stats: Awaited<ReturnType<typeof getSiteStats>> }) {
  return (
    <section className="fpb-section">
      <div className="fpb-inner">
        {[
          { n: `${(stats.studentCount / 1000).toFixed(0)}K+`, l: 'Entrepreneurs trained' },
          { n: `${stats.courseCount}`,                          l: 'Premium courses' },
          { n: `${stats.rating}/5`,                             l: 'Average rating' },
          { n: '30+',                                           l: 'AI agents running' },
        ].map((s, i) => (
          <div key={i} className="fpb-item">
            <span className="fpb-n">{s.n}</span>
            <span className="fpb-l">{s.l}</span>
          </div>
        ))}
      </div>

      <style>{`
        .fpb-section {
          background: var(--bg1);
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
        }
        .fpb-inner {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          max-width: 1280px;
          margin: 0 auto;
          border-left: 1px solid var(--border);
        }
        .fpb-item {
          padding: 28px 32px;
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .fpb-n {
          font-family: var(--H);
          font-size: clamp(24px, 3vw, 40px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 1;
          background: linear-gradient(135deg, var(--gold), var(--gold2));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .fpb-l {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .14em;
          text-transform: uppercase;
          color: var(--muted);
        }
        @media (max-width: 700px) {
          .fpb-inner { grid-template-columns: repeat(2, 1fr); }
          .fpb-item:nth-child(2) { border-right: none; }
          .fpb-item:nth-child(3) { border-top: 1px solid var(--border); }
        }
        @media (max-width: 400px) {
          .fpb-inner { grid-template-columns: 1fr 1fr; border-left: none; }
          .fpb-item { padding: 20px 18px; }
        }
      `}</style>
    </section>
  )
}

function FunnelStatement() {
  return (
    <section className="fstmt-section">
      <div className="fstmt-img-col">
        <Image
          src={IMG.stmtVisual}
          alt="Marcus Vance"
          fill
          sizes="(max-width: 900px) 100vw, 50vw"
          className="fstmt-photo"
        />
        <div className="fstmt-overlay" />
        <div className="fstmt-float-quote">
          <span className="fstmt-float-label">MARCUS VANCE — 2026</span>
          <p className="fstmt-quote">&ldquo;Knowledge without execution<br />is just entertainment.&rdquo;</p>
        </div>
      </div>

      <div className="fstmt-text-col">
        <span className="fstmt-eyebrow">THE PHILOSOPHY</span>
        <h2 className="fstmt-h2">
          I failed before<br />
          <em className="grad-text" style={{ fontStyle: 'normal' }}>I figured it out.</em>
        </h2>
        <p className="fstmt-body">
          For two years I bought every course, joined every mastermind, consumed every piece of content I could find. Most of it was vague, theoretical, designed to sell you the next thing.
        </p>
        <p className="fstmt-body">
          So I built the system I wished existed. Battle-tested. Measurable. Actionable on day one.
          That system is now 877 courses and counting.
        </p>
        <div className="fstmt-milestone-list">
          {[
            { y: '2014', e: 'First online business. $0 revenue. Learned the hard way.' },
            { y: '2016', e: 'Cracked digital ads. First $10k month. Started documenting.' },
            { y: '2020', e: 'First course. 300 students in 30 days.' },
            { y: '2026', e: '877 courses. 12,400+ entrepreneurs. The platform IS the mission.' },
          ].map((m, i) => (
            <div key={i} className="fstmt-mile">
              <span className="fstmt-mile-y">{m.y}</span>
              <div className="fstmt-mile-dot" />
              <span className="fstmt-mile-e">{m.e}</span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .fstmt-section {
          display: grid;
          grid-template-columns: 1fr 1fr;
          min-height: 80vh;
          border-top: 1px solid var(--border);
        }
        .fstmt-img-col {
          position: relative;
          overflow: hidden;
          border-right: 1px solid var(--border);
        }
        .fstmt-photo {
          object-fit: cover;
          object-position: center top;
          filter: brightness(0.82) contrast(1.06);
        }
        .fstmt-overlay {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(to right, rgba(10,10,10,.3) 0%, transparent 50%),
            linear-gradient(to top, rgba(10,10,10,.7) 0%, transparent 40%);
          pointer-events: none;
        }
        .fstmt-float-quote {
          position: absolute;
          bottom: 40px;
          left: 36px;
          right: 36px;
          background: rgba(10,10,10,.78);
          border: 1px solid var(--border2);
          border-radius: 14px;
          padding: 24px 28px;
          backdrop-filter: blur(14px);
        }
        .fstmt-float-label {
          display: block;
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .14em;
          color: var(--gold2);
          text-transform: uppercase;
          margin-bottom: 10px;
        }
        .fstmt-quote {
          font-family: var(--H);
          font-size: clamp(15px, 1.4vw, 20px);
          font-weight: 700;
          font-style: italic;
          line-height: 1.5;
          color: var(--fg2);
          letter-spacing: -.02em;
        }
        .fstmt-text-col {
          padding: 80px 56px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 0;
        }
        .fstmt-eyebrow {
          display: block;
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .18em;
          text-transform: uppercase;
          color: var(--gold2);
          margin-bottom: 24px;
        }
        .fstmt-h2 {
          font-family: var(--H);
          font-size: clamp(36px, 5.5vw, 76px);
          font-weight: 900;
          letter-spacing: -0.052em;
          line-height: 0.92;
          margin-bottom: 32px;
        }
        .fstmt-body {
          font-size: 15px;
          color: var(--muted);
          line-height: 1.82;
          max-width: 480px;
          margin-bottom: 18px;
        }
        .fstmt-milestone-list {
          margin-top: 36px;
          display: flex;
          flex-direction: column;
        }
        .fstmt-mile {
          display: grid;
          grid-template-columns: 52px 20px 1fr;
          align-items: center;
          gap: 16px;
          padding: 18px 0;
          border-bottom: 1px solid var(--border);
        }
        .fstmt-mile:first-child { border-top: 1px solid var(--border); }
        .fstmt-mile-y {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .12em;
          color: var(--gold2);
        }
        .fstmt-mile-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--gold);
          justify-self: center;
        }
        .fstmt-mile-e {
          font-size: 13px;
          color: var(--fg2);
          line-height: 1.6;
        }
        @media (max-width: 1000px) {
          .fstmt-section { grid-template-columns: 1fr; }
          .fstmt-img-col { min-height: 55vw; max-height: 480px; border-right: none; border-bottom: 1px solid var(--border); }
          .fstmt-text-col { padding: 60px var(--page-px); }
        }
        @media (max-width: 640px) {
          .fstmt-text-col { padding: 48px var(--page-px); }
          .fstmt-float-quote { bottom: 20px; left: 20px; right: 20px; padding: 18px 20px; }
        }
      `}</style>
    </section>
  )
}

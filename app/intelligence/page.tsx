import type { Metadata } from 'next'
import Link from 'next/link'
import ClipReveal from '@/components/ClipReveal'
import AnimatedText from '@/components/AnimatedText'

export const metadata: Metadata = {
  title: 'Marcus Intelligence — AI-Piloted Company',
  description: 'A fully AI-operated digital education company. No employees. One founder, 18 AI agents. Marcus Vance / Lucky North Star LLC.',
  robots: { index: true, follow: true },
}

const BUILD_LOG = [
  {
    session: '001',
    date: '2026-05',
    title: 'Foundation',
    items: [
      'Next.js 14 App Router — full marketing site (12 public pages)',
      'Supabase LMS — auth, profiles, enrollments, course_progress, payments, tickets',
      'Stripe checkout — monthly ($47/mo) + lifetime ($597) plans',
      'Coinbase Commerce — crypto payment option',
      'Currency converter — 15+ currencies, IP-based auto-detection',
    ],
  },
  {
    session: '002',
    date: '2026-05',
    title: 'Security & Trust',
    items: [
      'Anti-fraud registration — phone uniqueness, name deduplication, 1 account per person',
      'Self-serve 30-day refund — eligibility auto-checked, Stripe refund automated',
      'Admin panel — refund checker, application management, protected by email gate',
      'Consent Mode v2 — GDPR compliant cookie banner, GTM/GA4 integration',
    ],
  },
  {
    session: '003',
    date: '2026-05',
    title: 'Editorial UI',
    items: [
      'GSAP scroll animations — HomeHero, ClipReveal, AnimatedText, SplitWipe, FeaturedGrid',
      'Editorial homepage — disciplines rows, testimonial rows, phases method section',
      'Blog — pulls live from WordPress REST API, full article pages',
      'Course catalogue — 1,000 courses, 5 disciplines, grid + filter view',
      'SEO infrastructure — sitemap.xml, robots.txt, OpenGraph, schema.org JSON-LD',
    ],
  },
  {
    session: '004',
    date: '2026-05',
    title: 'Growth & Referrals',
    items: [
      'Affiliate programme page — 40% commission, 30-day cookie, 45-day hold',
      'Affiliate application system — API-backed form, duplicate detection, Supabase storage',
      'Referral tracking — unique codes, click attribution, conversion recording',
      'Invite module — OAuth contact import (Google/Microsoft), CSV import, Web Contact Picker API',
      'Transactional invite emails — Resend API, RFC 8058 List-Unsubscribe headers',
      'Affiliate dashboard — stats, QR code, slug editor, anonymised conversion table',
    ],
  },
  {
    session: '005',
    date: '2026-05',
    title: 'Support & Cleanup',
    items: [
      'Support ticket detail page — full thread view, status badges, Marcus AI reply styling',
      'WordPress/SSP audit — removed Seriously Simple Podcasting dead code entirely',
      'Podcast pages rebuilt — static "coming soon" for both public and dashboard views',
      'Route cleanup — deleted migrate-courses endpoint, podcast slug pages, PodcastPlayer',
      'Legal hardening — Terms §8a Referral Invite, Privacy §7 Referral Data Handling',
      'Environment variables — full .env.local.example with all required keys documented',
    ],
  },
]

const AGENTS = [
  { id: '01', role: 'Architect', model: 'claude-opus-4-7', task: 'System design, API architecture, database schema' },
  { id: '02', role: 'Frontend', model: 'claude-sonnet-4-6', task: 'React/Next.js components, CSS, animations' },
  { id: '03', role: 'Backend', model: 'claude-sonnet-4-6', task: 'API routes, Supabase queries, server actions' },
  { id: '04', role: 'Security', model: 'claude-opus-4-7', task: 'Auth, fraud prevention, rate limiting, input validation' },
  { id: '05', role: 'Copywriter', model: 'claude-sonnet-4-6', task: 'Sales pages, emails, CTAs, legal text' },
  { id: '06', role: 'SEO', model: 'claude-haiku-4-5', task: 'Metadata, structured data, sitemaps, keywords' },
  { id: '07', role: 'DevOps', model: 'claude-sonnet-4-6', task: 'Vercel config, env vars, deployment pipeline' },
  { id: '08', role: 'Compliance', model: 'claude-opus-4-7', task: 'GDPR, CAN-SPAM, Terms of Service, Privacy Policy' },
  { id: '09', role: 'Analytics', model: 'claude-sonnet-4-6', task: 'GTM, GA4, Meta CAPI, TikTok Events, audience sync' },
  { id: '10', role: 'Finance', model: 'claude-haiku-4-5', task: 'Stripe webhooks, refund logic, commission calculations' },
  { id: '11', role: 'Growth', model: 'claude-sonnet-4-6', task: 'Affiliate system, referral tracking, invite module' },
  { id: '12', role: 'Support', model: 'claude-haiku-4-5', task: 'Ticket routing, AI-generated draft replies' },
  { id: '13', role: 'Content', model: 'claude-sonnet-4-6', task: 'Blog posts, course descriptions, email sequences' },
  { id: '14', role: 'Researcher', model: 'claude-opus-4-7', task: 'Market research, competitor analysis, trend reports' },
  { id: '15', role: 'QA', model: 'claude-sonnet-4-6', task: 'TypeScript checks, audit reports, regression testing' },
  { id: '16', role: 'Designer', model: 'claude-sonnet-4-6', task: 'Editorial system, typography, colour palette, layout' },
  { id: '17', role: 'Integrations', model: 'claude-haiku-4-5', task: 'WordPress API, OAuth flows, external webhooks' },
  { id: '18', role: 'Memory', model: 'claude-sonnet-4-6', task: 'Session continuity, project memory, context management' },
]

export default function IntelligencePage() {
  const totalItems = BUILD_LOG.reduce((sum, s) => sum + s.items.length, 0)

  return (
    <>
      {/* ── HERO ── */}
      <section className="int-hero">
        <div className="container">
          <ClipReveal direction="fade">
            <span className="cat-num" style={{ display: 'block', marginBottom: 20 }}>
              MARCUS INTELLIGENCE — LUCKY NORTH STAR LLC
            </span>
          </ClipReveal>
          <AnimatedText
            html='A company<br>run by<br><em class="grad-text" style="font-style:normal">machines.</em>'
            as="h1"
            className="int-h1"
            by="chars"
            stagger={0.014}
            triggerStart="top 95%"
          />
          <ClipReveal direction="fade" delay={0.5}>
            <p className="int-sub">
              No employees. No office. One founder and 18 Claude AI agents.
              Marcus Vance is proof that a profitable digital education company can be built,
              operated, and scaled entirely by artificial intelligence.
            </p>
          </ClipReveal>
        </div>
      </section>

      {/* ── PROOF NUMBERS ── */}
      <section className="int-stats">
        {[
          { n: '0', label: 'Employees' },
          { n: '1', label: 'Founder' },
          { n: '18', label: 'AI Agents' },
          { n: String(totalItems), label: 'Features shipped' },
          { n: String(BUILD_LOG.length), label: 'Build sessions' },
        ].map((s, i) => (
          <div key={i} className="int-stat">
            <div className="int-stat-n grad-text">{s.n}</div>
            <div className="int-stat-l">{s.label}</div>
          </div>
        ))}
      </section>

      {/* ── WHAT THIS IS ── */}
      <section className="int-section container">
        <ClipReveal direction="up">
          <div className="int-intro glass-card">
            <div className="int-intro-left">
              <span className="cat-num">THE EXPERIMENT</span>
              <h2 className="int-intro-h2">
                Can AI run<br />a company?
              </h2>
            </div>
            <div className="int-intro-right">
              <p>
                Marcus Vance / Lucky North Star LLC is a fully operational EdTech company
                generating real revenue from a 1,000-course library serving 12,400+ entrepreneurs.
              </p>
              <p>
                Every line of code, every legal document, every email template, every API
                integration — designed, written, and deployed by Claude AI agents under the
                direction of one human founder.
              </p>
              <p>
                This page is updated after every build session. It is a living record
                of what AI-first execution looks like in practice.
              </p>
            </div>
          </div>
        </ClipReveal>
      </section>

      {/* ── AGENT ROSTER ── */}
      <section className="int-agents">
        <div className="int-agents-header">
          <ClipReveal direction="fade">
            <span className="cat-num">THE TEAM — 18 AI AGENTS</span>
          </ClipReveal>
          <div className="int-agents-rule" />
          <ClipReveal direction="fade" delay={0.1}>
            <Link href="/team" className="btn-text" style={{ fontSize: 10 }}>FULL ROSTER →</Link>
          </ClipReveal>
        </div>
        {AGENTS.map((a, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.025}>
            <div className="int-agent-row">
              <span className="int-agent-id">{a.id}</span>
              <span className="int-agent-role">{a.role}</span>
              <span className="int-agent-model">{a.model}</span>
              <span className="int-agent-task">{a.task}</span>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── BUILD LOG ── */}
      <section className="int-log">
        <div className="int-log-header container">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>BUILD LOG — WHAT WAS SHIPPED</span>
            <h2 className="int-log-h2">
              {totalItems} features.<br />
              <em className="grad-text" style={{ fontStyle: 'normal' }}>Zero engineers.</em>
            </h2>
          </ClipReveal>
        </div>

        {BUILD_LOG.map((session, si) => (
          <ClipReveal key={si} direction="up" delay={si * 0.04}>
            <div className="int-session">
              <div className="int-session-meta">
                <span className="int-session-num">{session.session}</span>
                <div>
                  <div className="int-session-title">{session.title}</div>
                  <div className="int-session-date cat-num">{session.date}</div>
                </div>
              </div>
              <div className="int-session-items">
                {session.items.map((item, ii) => (
                  <div key={ii} className="int-session-item">
                    <span className="int-item-dot">✦</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── CLOSING ── */}
      <section className="int-closing container">
        <ClipReveal direction="fade">
          <div className="int-closing-inner">
            <span className="cat-num" style={{ display: 'block', marginBottom: 20 }}>THE POINT</span>
            <AnimatedText
              html='The future of<br>work is already<br><em class="grad-text" style="font-style:normal">here.</em>'
              as="h2"
              className="int-closing-h2"
              by="chars"
              stagger={0.016}
              triggerStart="top 88%"
            />
            <p className="int-closing-sub">
              If you are still waiting to hire a developer, a copywriter, a marketer —
              you are solving a problem that no longer exists.
              The constraint is vision. The execution is automated.
            </p>
            <Link href="/courses" className="btn-gold" style={{ fontSize: 14 }}>
              Learn the systems →
            </Link>
          </div>
        </ClipReveal>
      </section>

      <style>{`
        .int-hero {
          padding: calc(var(--nav-h) + 80px) 0 100px;
          border-bottom: 1px solid var(--border);
          background: radial-gradient(ellipse 60% 50% at 50% 0%, rgba(196,150,58,0.08) 0%, transparent 65%);
        }
        .int-h1 {
          font-family: var(--H);
          font-size: clamp(64px, 12vw, 160px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.88;
          margin: 24px 0 32px;
        }
        .int-sub {
          font-size: 17px;
          color: var(--muted);
          line-height: 1.8;
          max-width: 600px;
        }

        .int-stats {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          border-bottom: 1px solid var(--border);
          background: var(--bg1);
        }
        .int-stat {
          padding: 40px var(--page-px);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 6px;
          text-align: center;
        }
        .int-stat:last-child { border-right: none; }
        .int-stat-n {
          font-family: var(--H);
          font-size: clamp(32px, 4vw, 56px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 1;
        }
        .int-stat-l {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .12em;
          color: var(--muted);
          text-transform: uppercase;
        }

        .int-section { padding: 80px 0; border-bottom: 1px solid var(--border); }
        .int-intro {
          display: grid;
          grid-template-columns: 1fr 1.4fr;
          gap: 60px;
          padding: 56px;
          align-items: start;
        }
        .int-intro-h2 {
          font-family: var(--H);
          font-size: clamp(32px, 4vw, 56px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          margin-top: 12px;
        }
        .int-intro-right { display: flex; flex-direction: column; gap: 18px; }
        .int-intro-right p { font-size: 14px; color: var(--muted); line-height: 1.85; }

        .int-agents { border-top: 1px solid var(--border); }
        .int-agents-header {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 40px var(--page-px);
          border-bottom: 1px solid var(--border);
        }
        .int-agents-rule { flex: 1; height: 1px; background: var(--border); }
        .int-agent-row {
          display: grid;
          grid-template-columns: 48px 140px 200px 1fr;
          align-items: center;
          gap: 32px;
          padding: 20px var(--page-px);
          border-bottom: 1px solid var(--border);
          transition: background .2s;
        }
        .int-agent-row:hover { background: var(--glass); }
        .int-agent-id {
          font-family: var(--MONO);
          font-size: 13px;
          color: var(--border2);
          letter-spacing: -.02em;
        }
        .int-agent-role {
          font-family: var(--H);
          font-size: 14px;
          font-weight: 700;
          letter-spacing: -.01em;
        }
        .int-agent-model {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .08em;
          color: var(--gold2);
          text-transform: uppercase;
        }
        .int-agent-task { font-size: 13px; color: var(--muted); }

        .int-log { border-top: 1px solid var(--border); background: var(--bg1); }
        .int-log-header { padding: 80px 0 56px; }
        .int-log-h2 {
          font-family: var(--H);
          font-size: clamp(40px, 6vw, 80px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          margin-top: 12px;
        }
        .int-session {
          display: grid;
          grid-template-columns: 280px 1fr;
          border-top: 1px solid var(--border);
        }
        .int-session-meta {
          padding: 40px var(--page-px);
          border-right: 1px solid var(--border);
          display: flex;
          align-items: flex-start;
          gap: 24px;
        }
        .int-session-num {
          font-family: var(--MONO);
          font-size: clamp(40px, 5vw, 72px);
          font-weight: 400;
          color: var(--border2);
          letter-spacing: -.04em;
          line-height: 1;
          flex-shrink: 0;
        }
        .int-session-title {
          font-family: var(--H);
          font-size: 20px;
          font-weight: 800;
          letter-spacing: -.02em;
          margin-top: 8px;
        }
        .int-session-date { opacity: .6; margin-top: 4px; }
        .int-session-items {
          padding: 40px var(--page-px);
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .int-session-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          font-size: 14px;
          color: var(--muted);
          line-height: 1.6;
        }
        .int-item-dot { color: var(--gold2); font-size: 8px; margin-top: 5px; flex-shrink: 0; }

        .int-closing {
          padding: 140px 0 160px;
          border-top: 1px solid var(--border);
        }
        .int-closing-inner { max-width: 800px; }
        .int-closing-h2 {
          font-family: var(--H);
          font-size: clamp(52px, 9vw, 120px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.9;
          margin: 12px 0 40px;
        }
        .int-closing-sub {
          font-size: 17px;
          color: var(--muted);
          line-height: 1.8;
          max-width: 560px;
          margin-bottom: 40px;
        }

        @media (max-width: 1000px) {
          .int-stats { grid-template-columns: repeat(3, 1fr); }
          .int-stat:nth-child(3) { border-right: none; }
          .int-intro { grid-template-columns: 1fr; gap: 36px; padding: 40px; }
          .int-agent-row { grid-template-columns: 48px 120px 1fr; }
          .int-agent-task { display: none; }
        }
        @media (max-width: 768px) {
          .int-stats { grid-template-columns: repeat(2, 1fr); }
          .int-stat:nth-child(2) { border-right: none; }
          .int-session { grid-template-columns: 1fr; }
          .int-session-meta { border-right: none; border-bottom: 1px solid var(--border); padding: 28px var(--page-px); }
          .int-agent-row { grid-template-columns: 44px 1fr; gap: 16px; }
          .int-agent-model { display: none; }
        }
        @media (max-width: 480px) {
          .int-stats { grid-template-columns: 1fr 1fr; }
          .int-intro { padding: 28px 24px; }
          .int-session-items { padding: 28px var(--page-px); }
        }
      `}</style>
    </>
  )
}

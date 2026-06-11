import type { Metadata } from 'next'
import DownloadButtons from '@/components/DownloadButtons'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Infrastructure You Own. Intelligence You Control. — Marcus Vance',
  description:
    'AI-powered P2P distributed platform. 1,400+ courses, exclusive podcasts, personal AI advisor. Download the Android APK and own your intelligence network.',
  robots: { index: true, follow: true },
}

const LIVE_FEED = [
  { ts: '22:47:03', agent: 'Agent/09 · Analytics', event: 'Audience sync complete — 3 segments updated' },
  { ts: '22:47:01', agent: 'Agent/06 · SEO', event: 'Sitemap regenerated — 1,247 URLs indexed' },
  { ts: '22:46:58', agent: 'Agent/11 · Growth', event: 'Affiliate commission calculated — ref:92841' },
  { ts: '22:46:54', agent: 'Agent/04 · Security', event: 'Auth token rotated — session hardened' },
  { ts: '22:46:51', agent: 'Agent/18 · Memory', event: 'Context snapshot saved — 4,218 vectors' },
  { ts: '22:46:48', agent: 'Agent/03 · Backend', event: 'Webhook received — purchase event processed' },
  { ts: '22:46:45', agent: 'Agent/02 · Frontend', event: 'Cache invalidated — CDN edge refreshed' },
  { ts: '22:46:41', agent: 'Agent/14 · Researcher', event: 'Market scan complete — 12 signals logged' },
  { ts: '22:46:37', agent: 'Agent/12 · Support', event: 'Ticket #4491 triaged — draft generated' },
  { ts: '22:46:33', agent: 'Agent/07 · DevOps', event: 'Health check passed — all nodes operational' },
  { ts: '22:46:29', agent: 'Agent/05 · Copywriter', event: 'Email sequence updated — 3 variants live' },
  { ts: '22:46:24', agent: 'Agent/13 · Content', event: 'Course description revised — published' },
]

const TECH_STATS = [
  { value: '1,400+', label: 'Courses available', sub: 'across all disciplines' },
  { value: 'P2P', label: 'Distributed network', sub: 'no central point of failure' },
  { value: '24/7', label: 'AI advisor active', sub: 'always online' },
  { value: '0', label: 'Credit card required', sub: 'free to download' },
]

const PILLARS = [
  {
    id: 'SYS/01',
    title: 'Sovereign infrastructure.',
    body:
      'No third-party platform controls your system. Your node, your data, your rules. The architecture is designed to operate independently of any single provider.',
    tags: ['P2P', 'DISTRIBUTED', 'SOVEREIGN'],
  },
  {
    id: 'SYS/02',
    title: 'Autonomous intelligence.',
    body:
      'AI advisor and P2P network coordinate continuously — analytics, growth, content, DevOps. The system shares context, self-corrects, and improves over time.',
    tags: ['AI ADVISOR', 'AUTONOMOUS', 'SELF-HEALING'],
  },
  {
    id: 'SYS/03',
    title: 'Future-proof by design.',
    body:
      'Every component is modular and upgradeable. New models, new tools, new integrations — the system absorbs them without disruption. Built to compound over time.',
    tags: ['MODULAR', 'UPGRADEABLE', 'COMPOUNDING'],
  },
]

export default function LandingCPage() {
  return (
    <>
      {/* ── HERO — left-heavy layout ── */}
      <section className="lc-hero">
        <div className="lc-hero-layout">
          {/* Left: main content */}
          <div className="lc-hero-left">
            <div className="lc-status-bar">
              <span className="lc-status-dot" />
              <span className="cat-num" style={{ color: 'var(--gold2)' }}>SYSTEM STATUS — OPERATIONAL</span>
              <span className="cat-num" style={{ opacity: .45, marginLeft: 'auto' }}>AI ADVISOR ACTIVE</span>
            </div>

            <h1 className="lc-h1">
              Infrastructure<br />
              you own.<br />
              <span className="grad-text">Intelligence<br />you control.</span>
            </h1>

            <p className="lc-sub">
              AI-powered P2P platform. 1,400+ courses, exclusive podcasts, personal AI advisor.
              No central dependency. Download the node.
            </p>

            <div className="lc-cta-wrap">
              <DownloadButtons size="lg" />
            </div>

            <div className="lc-tech-note">
              <span className="cat-num" style={{ color: 'var(--gold2)' }}>$ ./centurion --install --platform=android · No credit card required</span>
            </div>
          </div>

          {/* Right: live feed terminal */}
          <div className="lc-terminal">
            <div className="lc-term-header">
              <span className="lc-term-dot lc-term-dot--red" />
              <span className="lc-term-dot lc-term-dot--yellow" />
              <span className="lc-term-dot lc-term-dot--green" />
              <span className="cat-num" style={{ marginLeft: 12, opacity: .5 }}>centurion — live ops</span>
            </div>
            <div className="lc-feed">
              {LIVE_FEED.map((entry, i) => (
                <div key={i} className="lc-feed-row">
                  <span className="lc-feed-ts">{entry.ts}</span>
                  <span className="lc-feed-agent">{entry.agent}</span>
                  <span className="lc-feed-event">{entry.event}</span>
                </div>
              ))}
              <div className="lc-feed-row lc-feed-cursor">
                <span className="lc-feed-ts">——:——:——</span>
                <span className="lc-cursor-blink">█</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TECH STATS ── */}
      <section className="lc-stats">
        {TECH_STATS.map((s, i) => (
          <div key={i} className="lc-stat">
            <div className="lc-stat-val grad-text">{s.value}</div>
            <div className="lc-stat-label cat-num">{s.label}</div>
            <div className="lc-stat-sub">{s.sub}</div>
          </div>
        ))}
      </section>

      {/* ── ARCHITECTURE ── */}
      <section className="lc-arch">
        <div className="container">
          <div className="lc-arch-header">
            <span className="cat-num">ARCHITECTURE — P2P DISTRIBUTED INTELLIGENCE</span>
            <div className="lc-rule" />
          </div>

          <div className="lc-pillars">
            {PILLARS.map((p, i) => (
              <div key={i} className="lc-pillar glass-card">
                <div className="lc-pillar-id cat-num">{p.id}</div>
                <h3 className="lc-pillar-title">{p.title}</h3>
                <p className="lc-pillar-body">{p.body}</p>
                <div className="lc-pillar-tags">
                  {p.tags.map((t) => (
                    <span key={t} className="lc-tag cat-num">{t}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AGENT GRID ── */}
      <section className="lc-agents">
        <div className="lc-agents-header container">
          <span className="cat-num">ACTIVE AGENT ROSTER — CENTURION NETWORK</span>
          <div className="lc-rule" />
          <span className="cat-num" style={{ opacity: .5, whiteSpace: 'nowrap' }}>AI NODES</span>
        </div>
        <div className="lc-agent-grid">
          {[
            ['01', 'Architect'],    ['02', 'Frontend'],    ['03', 'Backend'],
            ['04', 'Security'],     ['05', 'Copywriter'],  ['06', 'SEO'],
            ['07', 'DevOps'],       ['08', 'Compliance'],  ['09', 'Analytics'],
            ['10', 'Finance'],      ['11', 'Growth'],      ['12', 'Support'],
            ['13', 'Content'],      ['14', 'Researcher'],  ['15', 'QA'],
            ['16', 'Designer'],     ['17', 'Integrations'],['18', 'Memory'],
          ].map(([id, role]) => (
            <div key={id} className="lc-agent">
              <span className="lc-agent-status" />
              <span className="lc-agent-id cat-num">{id}</span>
              <span className="lc-agent-role">{role}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="lc-final">
        <div className="container">
          <div className="lc-final-inner">
            <div className="lc-final-term-strip">
              <span className="cat-num" style={{ color: 'var(--gold2)' }}>$ centurion init --node=yours</span>
            </div>
            <h2 className="lc-final-h2">
              Download the node.<br />
              <span className="grad-text">Own the system.</span>
            </h2>
            <p className="lc-final-sub">
              No cloud lock-in. No subscription to a platform you don't control.
              Centurion installs on your device and operates as your own distributed intelligence node.
            </p>
            <DownloadButtons size="lg" />
            <p className="cat-num" style={{ marginTop: 20, opacity: .35 }}>
              Android APK · Offline-capable · No credit card required
            </p>
          </div>
        </div>
      </section>

      <style>{`
        /* ── HERO ── */
        .lc-hero {
          border-bottom: 1px solid var(--border);
          background:
            linear-gradient(to right, rgba(196,150,58,0.04) 0%, transparent 50%),
            var(--bg);
          overflow: hidden;
        }
        .lc-hero-layout {
          display: grid;
          grid-template-columns: 1fr 480px;
          min-height: calc(100vh - var(--nav-h));
          align-items: stretch;
        }
        .lc-hero-left {
          padding: calc(var(--nav-h) + 80px) var(--page-px) 80px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 0;
          border-right: 1px solid var(--border);
        }
        .lc-status-bar {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 40px;
          padding: 8px 0;
          border-bottom: 1px solid var(--border);
        }
        .lc-status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #3fb950;
          flex-shrink: 0;
          animation: lc-blink 2s ease-in-out infinite;
        }
        @keyframes lc-blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: .3; }
        }
        .lc-h1 {
          font-family: var(--H);
          font-size: clamp(52px, 8vw, 120px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.88;
          margin-bottom: 36px;
        }
        .lc-sub {
          font-size: 16px;
          color: var(--muted);
          line-height: 1.8;
          max-width: 480px;
          margin-bottom: 40px;
        }
        .lc-cta-wrap { margin-bottom: 28px; }
        .lc-tech-note {
          display: inline-flex;
          align-items: center;
          background: rgba(0,0,0,0.5);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 9px 16px;
          width: fit-content;
        }

        /* Terminal */
        .lc-terminal {
          background: rgba(0,0,0,0.6);
          border-left: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .lc-term-header {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 14px 20px;
          background: rgba(255,255,255,0.03);
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }
        .lc-term-dot {
          width: 11px;
          height: 11px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .lc-term-dot--red    { background: #ff5f57; }
        .lc-term-dot--yellow { background: #febc2e; }
        .lc-term-dot--green  { background: #28c840; }
        .lc-feed {
          flex: 1;
          overflow: hidden;
          padding: 20px 20px;
          display: flex;
          flex-direction: column;
          gap: 0;
          mask-image: linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%);
        }
        .lc-feed-row {
          display: grid;
          grid-template-columns: 72px 200px 1fr;
          gap: 12px;
          padding: 7px 0;
          border-bottom: 1px solid rgba(255,255,255,0.04);
          align-items: start;
          animation: lc-feed-in .4s ease both;
        }
        @keyframes lc-feed-in {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: none; }
        }
        .lc-feed-ts {
          font-family: var(--MONO);
          font-size: 10px;
          color: var(--border2);
          letter-spacing: .04em;
          white-space: nowrap;
        }
        .lc-feed-agent {
          font-family: var(--MONO);
          font-size: 10px;
          color: var(--gold2);
          letter-spacing: .04em;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .lc-feed-event {
          font-family: var(--MONO);
          font-size: 10px;
          color: var(--muted);
          line-height: 1.5;
          letter-spacing: .02em;
        }
        .lc-feed-cursor {
          border-bottom: none;
          margin-top: 4px;
        }
        .lc-cursor-blink {
          font-family: var(--MONO);
          font-size: 12px;
          color: var(--gold2);
          animation: lc-cursor 1s step-end infinite;
          grid-column: 2 / -1;
        }
        @keyframes lc-cursor {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }

        /* ── STATS ── */
        .lc-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          border-bottom: 1px solid var(--border);
          background: var(--bg1);
        }
        .lc-stat {
          padding: 40px var(--page-px);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .lc-stat:last-child { border-right: none; }
        .lc-stat-val {
          font-family: var(--MONO);
          font-size: clamp(36px, 5vw, 60px);
          font-weight: 700;
          letter-spacing: -0.04em;
          line-height: 1;
        }
        .lc-stat-label { opacity: .8; }
        .lc-stat-sub { font-size: 11px; color: var(--border2); margin-top: 2px; }

        /* ── ARCHITECTURE ── */
        .lc-arch {
          padding: 100px 0;
          border-bottom: 1px solid var(--border);
        }
        .lc-arch-header {
          display: flex;
          align-items: center;
          gap: 24px;
          margin-bottom: 64px;
        }
        .lc-rule { flex: 1; height: 1px; background: var(--border); }
        .lc-pillars {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .lc-pillar {
          padding: 40px 36px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .lc-pillar-id { color: var(--gold2); opacity: 1; }
        .lc-pillar-title {
          font-family: var(--H);
          font-size: clamp(20px, 2.2vw, 28px);
          font-weight: 900;
          letter-spacing: -0.035em;
          line-height: 1.1;
        }
        .lc-pillar-body {
          font-size: 13px;
          color: var(--muted);
          line-height: 1.85;
          flex: 1;
        }
        .lc-pillar-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          padding-top: 16px;
          border-top: 1px solid var(--border);
        }
        .lc-tag {
          padding: 3px 10px;
          background: rgba(196,150,58,0.06);
          border: 1px solid rgba(196,150,58,0.15);
          border-radius: 4px;
          color: var(--gold2);
          font-size: 9px;
        }

        /* ── AGENT GRID ── */
        .lc-agents {
          border-bottom: 1px solid var(--border);
          background: var(--bg1);
        }
        .lc-agents-header {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 36px 0;
          border-bottom: 1px solid var(--border);
          margin-bottom: 0;
        }
        .lc-agent-grid {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          background: var(--border);
          gap: 1px;
        }
        .lc-agent {
          background: var(--bg1);
          padding: 20px 24px;
          display: flex;
          align-items: center;
          gap: 10px;
          transition: background .2s;
        }
        .lc-agent:hover { background: var(--bg2); }
        .lc-agent-status {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #3fb950;
          flex-shrink: 0;
          opacity: .7;
        }
        .lc-agent-id { color: var(--border2); font-size: 9px; }
        .lc-agent-role {
          font-family: var(--H);
          font-size: 13px;
          font-weight: 700;
          letter-spacing: -.01em;
        }

        /* ── FINAL CTA ── */
        .lc-final {
          padding: 120px 0;
          background: radial-gradient(ellipse 80% 60% at 20% 50%, rgba(196,150,58,0.07) 0%, transparent 65%);
        }
        .lc-final-inner {
          max-width: 720px;
          display: flex;
          flex-direction: column;
          gap: 0;
        }
        .lc-final-term-strip {
          display: inline-flex;
          background: rgba(0,0,0,0.5);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 8px 16px;
          width: fit-content;
          margin-bottom: 32px;
        }
        .lc-final-h2 {
          font-family: var(--H);
          font-size: clamp(48px, 8vw, 108px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.88;
          margin-bottom: 28px;
        }
        .lc-final-sub {
          font-size: 16px;
          color: var(--muted);
          line-height: 1.8;
          max-width: 520px;
          margin-bottom: 40px;
        }

        /* ── RESPONSIVE ── */
        @media (max-width: 1100px) {
          .lc-hero-layout  { grid-template-columns: 1fr 380px; }
          .lc-agent-grid   { grid-template-columns: repeat(4, 1fr); }
          .lc-feed-row     { grid-template-columns: 72px 160px 1fr; }
        }
        @media (max-width: 900px) {
          .lc-hero-layout  { grid-template-columns: 1fr; }
          .lc-hero-left    { border-right: none; padding-top: calc(var(--nav-h) + 56px); }
          .lc-terminal     { border-left: none; border-top: 1px solid var(--border); max-height: 320px; }
          .lc-stats        { grid-template-columns: repeat(2, 1fr); }
          .lc-stat:nth-child(2) { border-right: none; }
          .lc-stat:nth-child(n+3) { border-top: 1px solid var(--border); }
          .lc-pillars      { grid-template-columns: 1fr; }
          .lc-agent-grid   { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 640px) {
          .lc-h1 { font-size: clamp(44px, 14vw, 88px); }
          .lc-agent-grid   { grid-template-columns: repeat(2, 1fr); }
          .lc-feed-row     { grid-template-columns: 64px 1fr; }
          .lc-feed-agent   { display: none; }
          .lc-status-bar   { flex-wrap: wrap; }
        }
        @media (max-width: 480px) {
          .lc-agent-grid   { grid-template-columns: repeat(2, 1fr); }
          .lc-final        { padding: 80px 0; }
          .lc-arch         { padding: 64px 0; }
        }
      `}</style>
    </>
  )
}

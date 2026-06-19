import type { Metadata } from 'next'
import Link from 'next/link'
import ClipReveal from '@/components/ClipReveal'
import AnimatedText from '@/components/AnimatedText'

export const metadata: Metadata = {
  title: 'ELISE Intelligence — Marcus Vance AI Network',
  description: '30+ autonomous AI agents. P2P distributed network. Every node contributes RAM and memory to train ELISE — the intelligence behind Marcus Vance.',
  robots: { index: true, follow: true },
}

const AGENTS = [
  { id: '01', role: 'Architect',    task: 'System design, API architecture, data schema' },
  { id: '02', role: 'Frontend',     task: 'UI components, CSS, animations, design system' },
  { id: '03', role: 'Backend',      task: 'Server routes, database, server-side actions' },
  { id: '04', role: 'Security',     task: 'Authentication, anti-fraud, data validation' },
  { id: '05', role: 'Copywriter',   task: 'Marketing pages, emails, CTAs, legal text' },
  { id: '06', role: 'SEO',          task: 'Metadata, structured data, sitemaps, keywords' },
  { id: '07', role: 'DevOps',       task: 'Cloud infrastructure, deployment, delivery pipeline' },
  { id: '08', role: 'Compliance',   task: 'GDPR, regulatory compliance, ToS, privacy policy' },
  { id: '09', role: 'Analytics',    task: 'Tracking, attribution, server-side conversions' },
  { id: '10', role: 'Finance',      task: 'Payment webhooks, credit attribution, node rewards' },
  { id: '11', role: 'Growth',       task: 'Network expansion, node onboarding, app distribution' },
  { id: '12', role: 'Support',      task: 'Ticket triage, AI-generated draft responses' },
  { id: '13', role: 'Content',      task: 'Articles, course descriptions, email sequences' },
  { id: '14', role: 'Researcher',   task: 'Market intelligence, competitive analysis, trend reports' },
  { id: '15', role: 'QA',           task: 'Code audits, anomaly reports, regression testing' },
  { id: '16', role: 'Designer',     task: 'Editorial system, typography, palette, layout' },
  { id: '17', role: 'Integrations',   task: 'Third-party APIs, OAuth flows, external webhooks' },
  { id: '18', role: 'Memory',         task: 'Cross-session continuity, project memory, context management' },
  { id: '19', role: 'Social',         task: 'Auto-posting, platform content, engagement monitoring' },
  { id: '20', role: 'Upsell',         task: 'In-app upsell triggers, gems recommendations, upgrade flows' },
  { id: '21', role: 'Retention',      task: 'Churn detection, win-back sequences, inactivity alerts' },
  { id: '22', role: 'Onboarding',     task: 'New user activation, first-session flows, progress tracking' },
  { id: '23', role: 'Pedagogy',       task: 'Learning path optimization, quiz generation, difficulty tuning' },
  { id: '24', role: 'Satisfaction',   task: 'NPS collection, feedback analysis, response drafts' },
  { id: '25', role: 'Reputation',     task: 'Review monitoring, brand mentions, sentiment tracking' },
  { id: '26', role: 'CRO',            task: 'A/B test coordination, conversion tracking, UX recommendations' },
  { id: '27', role: 'Performance',    task: 'Core Web Vitals monitoring, speed optimization, CDN tuning' },
  { id: '28', role: 'P2P Scaling',    task: 'Auto-scale node network, peer discovery, load balancing' },
  { id: '29', role: 'Fed. Learning',  task: 'Distributed model training, gradient aggregation, privacy' },
  { id: '30', role: 'Veille',         task: 'Market intelligence, competitor monitoring, trend reports' },
]

const PILLARS = [
  {
    num: '01',
    title: 'Courses & Podcasts.',
    desc: 'The app hosts 877 courses and exclusive podcast series. Access everything offline, synced across all your devices. Your learning, your pace — no platform dependency.',
  },
  {
    num: '02',
    title: 'P2P Node Network.',
    desc: 'Every device running Marcus Vance becomes a node in the distributed network. During idle periods — night, standby, charging — your device contributes RAM and memory to the network.',
  },
  {
    num: '03',
    title: 'ELISE Training.',
    desc: 'The RAM and memory contributed by nodes feed ELISE — the AI at the core of Marcus Vance. The more nodes contribute, the more powerful the intelligence becomes. You are part of the system.',
  },
]

const HOW_IT_WORKS = [
  { step: '01', title: 'Download the app.', desc: 'Install Marcus Vance on your Android device. Direct APK download — no Play Store required.' },
  { step: '02', title: 'Earn credits passively.', desc: 'Your device contributes during idle periods (night, standby, charging + WiFi). Credits accumulate automatically.' },
  { step: '03', title: 'Unlock courses.', desc: 'Credits unlock courses proportionally to your contribution. The more you contribute, the more you access.' },
  { step: '04', title: 'Power ELISE.', desc: 'Your contribution feeds ELISE\'s training pipeline. You are a node in a distributed intelligence network.' },
]

export default function IntelligencePage() {
  return (
    <>
      {/* ── HERO ── */}
      <section className="int-hero">
        <div className="container">
          <ClipReveal direction="fade">
            <span className="cat-num" style={{ display: 'block', marginBottom: 20 }}>
              ELISE — MARCUS VANCE INTELLIGENCE NETWORK
            </span>
          </ClipReveal>
          <AnimatedText
            html='Distributed.<br>Autonomous.<br><em class="grad-text" style="font-style:normal">Sovereign.</em>'
            as="h1"
            className="int-h1"
            by="chars"
            stagger={0.014}
            triggerStart="top 95%"
          />
          <ClipReveal direction="fade" delay={0.5}>
            <p className="int-sub">
              ELISE is the AI at the core of Marcus Vance. She runs on a P2P distributed network
              powered by nodes — devices of users who download the app. Every node contributes
              RAM and memory. Every contribution earns credits that unlock courses.
            </p>
          </ClipReveal>
          <ClipReveal direction="fade" delay={0.7}>
            <Link href="/download" className="btn-gold" style={{ fontSize: 14, marginTop: 32, display: 'inline-flex' }}>
              Become a node →
            </Link>
          </ClipReveal>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="int-stats">
        {[
          { n: '30+',   label: 'AI Agents' },
          { n: 'P2P',   label: 'Network type' },
          { n: '24/7',  label: 'Operational' },
          { n: '877+',   label: 'Courses available' },
          { n: '0',     label: 'Central dependency' },
        ].map((s, i) => (
          <div key={i} className="int-stat">
            <div className="int-stat-n grad-text">{s.n}</div>
            <div className="int-stat-l">{s.label}</div>
          </div>
        ))}
      </section>

      {/* ── THREE PILLARS ── */}
      <section className="int-pillars-section">
        <div className="container">
          <ClipReveal direction="fade">
            <span className="cat-num" style={{ display: 'block', marginBottom: 20, paddingTop: 80 }}>THE SYSTEM — THREE PILLARS</span>
          </ClipReveal>
          <div className="int-pillars-grid">
            {PILLARS.map((p, i) => (
              <ClipReveal key={i} direction="up" delay={i * 0.08}>
                <div className="int-pillar-card glass-card">
                  <span className="cat-num" style={{ color: 'var(--gold2)' }}>{p.num}</span>
                  <h3 className="int-pillar-title">{p.title}</h3>
                  <p className="int-pillar-desc">{p.desc}</p>
                </div>
              </ClipReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="int-how">
        <div className="int-how-header container">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>HOW IT WORKS — THE CREDIT CYCLE</span>
            <AnimatedText
              html='Download.<br>Contribute.<br><em class="grad-text" style="font-style:normal">Unlock.</em>'
              as="h2"
              className="int-log-h2"
              by="chars"
              stagger={0.015}
              triggerStart="top 90%"
            />
          </ClipReveal>
        </div>
        <div className="int-how-grid container">
          {HOW_IT_WORKS.map((h, i) => (
            <ClipReveal key={i} direction="up" delay={i * 0.07}>
              <div className="int-how-card glass-card">
                <span className="int-how-step grad-text">{h.step}</span>
                <h3 className="int-how-title">{h.title}</h3>
                <p className="int-how-desc">{h.desc}</p>
              </div>
            </ClipReveal>
          ))}
        </div>
      </section>

      {/* ── CONTRIBUTION CONDITIONS ── */}
      <section className="int-conditions">
        <div className="container">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 20 }}>NODE REQUIREMENTS — MAXIMUM CONTRIBUTION</span>
          </ClipReveal>
          <div className="int-cond-grid glass-card">
            {[
              { icon: '◉', label: 'Device on', desc: 'The device must be powered on during the contribution window.' },
              { icon: '⌁', label: 'WiFi connected', desc: 'A stable WiFi connection is required to transmit data to the network.' },
              { icon: '⚡', label: 'Plugged in', desc: 'The device must be charging to allow intensive resource use.' },
              { icon: '◌', label: 'Idle / standby', desc: 'Maximum contribution happens when the device is not actively used — nights and standby periods.' },
            ].map((c, i) => (
              <div key={i} className="int-cond-item">
                <span className="int-cond-icon grad-text">{c.icon}</span>
                <span className="int-cond-label">{c.label}</span>
                <p className="int-cond-desc">{c.desc}</p>
              </div>
            ))}
          </div>
          <ClipReveal direction="fade" delay={0.2}>
            <p className="int-cond-note cat-num">
              During active use, Marcus Vance switches to passive standby mode — minimal contribution, node stays live.
            </p>
          </ClipReveal>
        </div>
      </section>

      {/* ── AGENT ROSTER ── */}
      <section className="int-agents">
        <div className="int-agents-header">
          <ClipReveal direction="fade">
            <span className="cat-num">ACTIVE AGENTS — CENTURION NETWORK</span>
          </ClipReveal>
          <div className="int-agents-rule" />
          <ClipReveal direction="fade" delay={0.1}>
            <span className="cat-num" style={{ color: 'var(--gold2)' }}>30 ACTIVE AGENTS</span>
          </ClipReveal>
        </div>
        {AGENTS.map((a, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.025}>
            <div className="int-agent-row">
              <span className="int-agent-id">{a.id}</span>
              <span className="int-agent-role">{a.role}</span>
              <span className="int-agent-task">{a.task}</span>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── CLOSING CTA ── */}
      <section className="int-closing container">
        <ClipReveal direction="fade">
          <div className="int-closing-inner">
            <span className="cat-num" style={{ display: 'block', marginBottom: 20 }}>CENTURION — 2026</span>
            <AnimatedText
              html='Download.<br>Contribute.<br><em class="grad-text" style="font-style:normal">Connect.</em>'
              as="h2"
              className="int-closing-h2"
              by="chars"
              stagger={0.016}
              triggerStart="top 88%"
            />
            <p className="int-closing-sub">
              Every device in the network makes ELISE stronger.
              Every node earns credits that unlock courses.
              The system grows with every download.
            </p>
            <Link href="/download" className="btn-gold" style={{ fontSize: 14 }}>
              Download the app →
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
        .int-pillars-section { border-bottom: 1px solid var(--border); padding-bottom: 80px; }
        .int-pillars-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-top: 40px;
        }
        .int-pillar-card { padding: 40px 36px; display: flex; flex-direction: column; gap: 14px; }
        .int-pillar-title {
          font-family: var(--H);
          font-size: clamp(20px, 2.5vw, 32px);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1.1;
          margin: 0;
        }
        .int-pillar-desc { font-size: 14px; color: var(--muted); line-height: 1.85; margin: 0; }
        .int-how { border-top: 1px solid var(--border); background: var(--bg1); }
        .int-how-header { padding: 80px 0 56px; }
        .int-log-h2 {
          font-family: var(--H);
          font-size: clamp(40px, 6vw, 80px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          margin-top: 12px;
        }
        .int-how-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          padding-bottom: 80px;
        }
        .int-how-card { padding: 36px 28px; display: flex; flex-direction: column; gap: 12px; }
        .int-how-step {
          font-family: var(--MONO);
          font-size: 11px;
          letter-spacing: .1em;
        }
        .int-how-title {
          font-family: var(--H);
          font-size: 18px;
          font-weight: 800;
          letter-spacing: -.02em;
          line-height: 1.2;
        }
        .int-how-desc { font-size: 13px; color: var(--muted); line-height: 1.8; margin: 0; }
        .int-conditions { border-top: 1px solid var(--border); padding: 80px 0; }
        .int-cond-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0;
          margin-top: 32px;
        }
        .int-cond-item {
          padding: 36px 28px;
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .int-cond-item:last-child { border-right: none; }
        .int-cond-icon { font-size: 24px; line-height: 1; }
        .int-cond-label {
          font-family: var(--H);
          font-size: 16px;
          font-weight: 800;
          letter-spacing: -.02em;
        }
        .int-cond-desc { font-size: 13px; color: var(--muted); line-height: 1.75; margin: 0; }
        .int-cond-note { display: block; margin-top: 24px; opacity: .5; }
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
          grid-template-columns: 48px 160px 1fr;
          align-items: center;
          gap: 32px;
          padding: 20px var(--page-px);
          border-bottom: 1px solid var(--border);
          transition: background .2s;
        }
        .int-agent-row:hover { background: var(--glass); }
        .int-agent-id { font-family: var(--MONO); font-size: 13px; color: var(--border2); letter-spacing: -.02em; }
        .int-agent-role { font-family: var(--H); font-size: 14px; font-weight: 700; letter-spacing: -.01em; }
        .int-agent-task { font-size: 13px; color: var(--muted); }
        .int-closing { padding: 140px 0 160px; border-top: 1px solid var(--border); }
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
          .int-pillars-grid { grid-template-columns: 1fr 1fr; }
          .int-how-grid { grid-template-columns: 1fr 1fr; }
          .int-cond-grid { grid-template-columns: 1fr 1fr; }
          .int-cond-item:nth-child(2) { border-right: none; }
          .int-agent-row { grid-template-columns: 48px 140px 1fr; }
          .int-agent-task { display: none; }
        }
        @media (max-width: 768px) {
          .int-stats { grid-template-columns: repeat(2, 1fr); }
          .int-stat:nth-child(2) { border-right: none; }
          .int-pillars-grid { grid-template-columns: 1fr; }
          .int-how-grid { grid-template-columns: 1fr; }
          .int-cond-grid { grid-template-columns: 1fr; }
          .int-cond-item { border-right: none; border-bottom: 1px solid var(--border); }
          .int-cond-item:last-child { border-bottom: none; }
          .int-agent-row { grid-template-columns: 44px 1fr; gap: 16px; }
        }
        @media (max-width: 480px) {
          .int-stats { grid-template-columns: 1fr 1fr; }
        }
      `}</style>
    </>
  )
}

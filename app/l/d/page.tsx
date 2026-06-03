import type { Metadata } from 'next'
import DownloadButtons from '@/components/DownloadButtons'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Your Competitors Aren\'t Waiting. — Marcus Vance',
  description:
    '12,400+ operators already running the system. Average 3.4× output increase in 90 days. Download the Marcus Vance app and close the gap.',
  robots: { index: true, follow: true },
}

const STATS = [
  { value: '12,400+', label: 'Active operators', detail: 'running the system today' },
  { value: '3.4×',   label: 'Output increase', detail: 'average in 90 days' },
  { value: '90',     label: 'Days to results', detail: 'median time to measurable ROI' },
  { value: '1,000+', label: 'Course hours', detail: 'across 5 disciplines' },
  { value: '18',     label: 'AI agents', detail: 'operating on your behalf' },
  { value: '47+',    label: 'Countries', detail: 'operators worldwide' },
]

const ADVANTAGES = [
  {
    num: '01',
    title: 'Operate smarter.',
    body: 'AI handles the repetitive. You focus on the strategic. Every tool, every course, every system — engineered to eliminate wasted time and amplify high-value output.',
    kpi: '+340%',
    kpiLabel: 'avg output',
  },
  {
    num: '02',
    title: 'Grow faster.',
    body: 'Proven frameworks from 12,400+ operators who have already done it. No experimentation tax. No years of trial and error. The path is documented — download and follow it.',
    kpi: '90',
    kpiLabel: 'days to ROI',
  },
  {
    num: '03',
    title: 'Increase output.',
    body: 'The platform compounds. More courses completed means better decisions. Better decisions mean faster growth. The system is designed to build on itself — automatically.',
    kpi: '1,000+',
    kpiLabel: 'hours of training',
  },
]

const OPERATORS = [
  { init: 'JM', name: 'Jordan M.', role: 'Entrepreneur', result: '+$11k/mo in 3 months' },
  { init: 'SA', name: 'Sarah A.',  role: 'Wellness coach', result: '×90 audience in 6 weeks' },
  { init: 'KT', name: 'Kevin T.',  role: 'E-commerce', result: '4× ROI in under 2 weeks' },
  { init: 'MP', name: 'Marie P.',  role: 'Consultant', result: '×3 revenue in 4 months' },
]

export default function LandingDPage() {
  return (
    <>
      {/* ── HERO — metrics-heavy dashboard feel ── */}
      <section className="ld-hero">
        <div className="container">
          <div className="ld-hero-inner">
            {/* Left: text */}
            <div className="ld-hero-text">
              <div className="ld-ticker">
                <span className="ld-ticker-dot" />
                <span className="cat-num">LIVE — 12,400+ OPERATORS RUNNING THE SYSTEM</span>
              </div>

              <h1 className="ld-h1">
                Your competitors<br />
                aren't<br />
                <span className="grad-text">waiting.</span>
              </h1>

              <p className="ld-sub">
                12,400+ operators already running the system. Average user reports
                3.4× output increase in 90 days. The gap widens daily.
                Courses, podcasts, AI agents — all in your pocket.
              </p>

              <div className="ld-cta-area">
                <DownloadButtons size="lg" />
                <p className="cat-num" style={{ marginTop: 16, opacity: .45 }}>
                  Free download · All platforms · No setup required
                </p>
              </div>
            </div>

            {/* Right: live dashboard panel */}
            <div className="ld-dashboard">
              <div className="ld-dash-header">
                <span className="cat-num" style={{ color: 'var(--gold2)' }}>OPERATOR DASHBOARD</span>
                <span className="ld-dash-live">
                  <span className="ld-dash-dot" />
                  <span className="cat-num" style={{ fontSize: 9 }}>LIVE</span>
                </span>
              </div>
              <div className="ld-dash-grid">
                {STATS.slice(0, 4).map((s, i) => (
                  <div key={i} className="ld-dash-cell">
                    <div className="ld-dash-val grad-text">{s.value}</div>
                    <div className="ld-dash-label cat-num">{s.label}</div>
                    <div className="ld-dash-detail">{s.detail}</div>
                  </div>
                ))}
              </div>
              <div className="ld-dash-bar">
                <div className="ld-bar-track">
                  <div className="ld-bar-fill" style={{ width: '78%' }} />
                </div>
                <span className="cat-num" style={{ fontSize: 9, opacity: .5 }}>OPERATOR CAPACITY — 78% DEPLOYED</span>
              </div>
              <div className="ld-dash-footer">
                <span className="cat-num" style={{ opacity: .4, fontSize: 9 }}>Last updated: 2026-06-03 · 22:47 UTC</span>
                <span className="cat-num" style={{ color: 'var(--gold2)', fontSize: 9 }}>47 COUNTRIES ACTIVE</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6 STAT BLOCKS ── */}
      <section className="ld-stats">
        {STATS.map((s, i) => (
          <div key={i} className="ld-stat">
            <div className="ld-stat-val grad-text">{s.value}</div>
            <div className="ld-stat-label cat-num">{s.label}</div>
            <div className="ld-stat-detail">{s.detail}</div>
          </div>
        ))}
      </section>

      {/* ── COMPETITIVE ADVANTAGE ── */}
      <section className="ld-adv">
        <div className="container">
          <div className="ld-adv-header">
            <span className="cat-num">COMPETITIVE ADVANTAGE — WHAT THE SYSTEM DELIVERS</span>
            <div className="ld-rule" />
          </div>
          <div className="ld-adv-grid">
            {ADVANTAGES.map((a, i) => (
              <div key={i} className="ld-adv-card glass-card">
                <div className="ld-adv-top">
                  <span className="cat-num" style={{ opacity: .5 }}>{a.num}</span>
                  <div className="ld-adv-kpi">
                    <span className="ld-adv-kpi-val grad-text">{a.kpi}</span>
                    <span className="ld-adv-kpi-l cat-num">{a.kpiLabel}</span>
                  </div>
                </div>
                <h3 className="ld-adv-title">{a.title}</h3>
                <p className="ld-adv-body">{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── OPERATOR PROOF ── */}
      <section className="ld-proof">
        <div className="container">
          <div className="ld-proof-header">
            <div>
              <span className="cat-num" style={{ display: 'block', marginBottom: 8 }}>
                OPERATOR RESULTS — VERIFIED
              </span>
              <h2 className="ld-proof-h2">
                Real operators.<br />
                <span className="grad-text">Real numbers.</span>
              </h2>
            </div>
            <div className="ld-proof-count">
              <div className="ld-proof-count-n grad-text">12,400+</div>
              <div className="cat-num" style={{ opacity: .6 }}>operators worldwide</div>
            </div>
          </div>

          <div className="ld-operator-grid">
            {OPERATORS.map((op, i) => (
              <div key={i} className="ld-operator glass-card">
                <div className="ld-op-avatar">{op.init}</div>
                <div className="ld-op-info">
                  <span className="ld-op-name">{op.name}</span>
                  <span className="ld-op-role cat-num">{op.role}</span>
                </div>
                <div className="ld-op-result">{op.result}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── ROI CALCULATOR VISUAL ── */}
      <section className="ld-roi">
        <div className="container">
          <div className="ld-roi-inner">
            <div className="ld-roi-text">
              <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>
                THE BUSINESS CASE
              </span>
              <h2 className="ld-roi-h2">
                The gap widens<br />
                <span className="grad-text">every day you wait.</span>
              </h2>
              <p className="ld-roi-sub">
                Every operator running the system is compounding their advantage.
                The frameworks, the AI, the courses — they work together.
                Each day of execution extends the lead over those who haven't started.
              </p>
              <DownloadButtons size="lg" />
            </div>
            <div className="ld-roi-chart">
              <div className="ld-chart-header">
                <span className="cat-num">OUTPUT TRAJECTORY — 90 DAYS</span>
              </div>
              <div className="ld-chart-body">
                {/* Visual bar chart */}
                {[
                  { day: 'Day 1',  pct: 12, label: 'Download + access' },
                  { day: 'Day 14', pct: 28, label: 'First system live' },
                  { day: 'Day 30', pct: 51, label: 'Consistent execution' },
                  { day: 'Day 60', pct: 74, label: 'Compound effects begin' },
                  { day: 'Day 90', pct: 100, label: '3.4× avg output increase' },
                ].map((bar, i) => (
                  <div key={i} className="ld-chart-row">
                    <span className="ld-chart-day cat-num">{bar.day}</span>
                    <div className="ld-chart-track">
                      <div
                        className="ld-chart-bar"
                        style={{ width: `${bar.pct}%`, animationDelay: `${i * 0.12}s` } as React.CSSProperties}
                      />
                    </div>
                    <span className="ld-chart-event">{bar.label}</span>
                  </div>
                ))}
              </div>
              <div className="ld-chart-footer">
                <span className="cat-num" style={{ opacity: .4, fontSize: 9 }}>
                  Based on average operator data across 12,400+ users
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        /* ── HERO ── */
        .ld-hero {
          padding: calc(var(--nav-h) + 80px) 0 80px;
          border-bottom: 1px solid var(--border);
          background: radial-gradient(ellipse 60% 70% at 100% 50%, rgba(196,150,58,0.07) 0%, transparent 65%);
        }
        .ld-hero-inner {
          display: grid;
          grid-template-columns: 1fr 520px;
          gap: 80px;
          align-items: center;
        }
        .ld-ticker {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: rgba(196,150,58,0.06);
          border: 1px solid rgba(196,150,58,0.18);
          border-radius: 100px;
          padding: 6px 16px;
          margin-bottom: 40px;
          width: fit-content;
        }
        .ld-ticker-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #3fb950;
          flex-shrink: 0;
          animation: ld-pulse 2s ease-in-out infinite;
        }
        @keyframes ld-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: .3; transform: scale(.7); }
        }
        .ld-h1 {
          font-family: var(--H);
          font-size: clamp(60px, 9vw, 130px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.86;
          margin-bottom: 36px;
        }
        .ld-sub {
          font-size: 16px;
          color: var(--muted);
          line-height: 1.8;
          max-width: 480px;
          margin-bottom: 40px;
        }
        .ld-cta-area { display: flex; flex-direction: column; }

        /* Dashboard panel */
        .ld-dashboard {
          background: var(--bg1);
          border: 1px solid var(--border2);
          border-radius: 16px;
          overflow: hidden;
        }
        .ld-dash-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px 20px;
          border-bottom: 1px solid var(--border);
          background: rgba(255,255,255,0.025);
        }
        .ld-dash-live {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .ld-dash-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #3fb950;
          animation: ld-pulse 2s ease-in-out infinite;
        }
        .ld-dash-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1px;
          background: var(--border);
        }
        .ld-dash-cell {
          background: var(--bg1);
          padding: 24px 20px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .ld-dash-val {
          font-family: var(--H);
          font-size: clamp(28px, 4vw, 44px);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1;
        }
        .ld-dash-label { opacity: .8; }
        .ld-dash-detail { font-size: 11px; color: var(--border2); margin-top: 2px; }
        .ld-dash-bar {
          padding: 16px 20px;
          border-top: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .ld-bar-track {
          height: 4px;
          background: var(--border);
          border-radius: 2px;
          overflow: hidden;
        }
        .ld-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--gold), var(--gold2));
          border-radius: 2px;
        }
        .ld-dash-footer {
          padding: 10px 20px;
          border-top: 1px solid var(--border);
          display: flex;
          justify-content: space-between;
          background: rgba(0,0,0,0.2);
        }

        /* ── 6 STATS ── */
        .ld-stats {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          border-bottom: 1px solid var(--border);
          background: var(--bg);
        }
        .ld-stat {
          padding: 36px 24px;
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .ld-stat:last-child { border-right: none; }
        .ld-stat-val {
          font-family: var(--H);
          font-size: clamp(28px, 3.5vw, 48px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1;
        }
        .ld-stat-label { opacity: .8; }
        .ld-stat-detail { font-size: 11px; color: var(--border2); margin-top: 2px; }

        /* ── ADVANTAGES ── */
        .ld-adv {
          padding: 100px 0;
          border-bottom: 1px solid var(--border);
          background: var(--bg1);
        }
        .ld-adv-header {
          display: flex;
          align-items: center;
          gap: 24px;
          margin-bottom: 56px;
        }
        .ld-rule { flex: 1; height: 1px; background: var(--border); }
        .ld-adv-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .ld-adv-card {
          padding: 40px 36px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .ld-adv-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }
        .ld-adv-kpi { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }
        .ld-adv-kpi-val {
          font-family: var(--H);
          font-size: clamp(28px, 3vw, 40px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1;
        }
        .ld-adv-kpi-l { opacity: .6; font-size: 9px; }
        .ld-adv-title {
          font-family: var(--H);
          font-size: clamp(22px, 2.5vw, 32px);
          font-weight: 900;
          letter-spacing: -0.035em;
          line-height: 1.1;
        }
        .ld-adv-body {
          font-size: 13px;
          color: var(--muted);
          line-height: 1.85;
          flex: 1;
        }

        /* ── PROOF ── */
        .ld-proof {
          padding: 100px 0;
          border-bottom: 1px solid var(--border);
        }
        .ld-proof-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 56px;
          gap: 40px;
          flex-wrap: wrap;
        }
        .ld-proof-h2 {
          font-family: var(--H);
          font-size: clamp(36px, 5vw, 68px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          margin-top: 12px;
        }
        .ld-proof-count { text-align: right; }
        .ld-proof-count-n {
          font-family: var(--H);
          font-size: clamp(40px, 5vw, 64px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 1;
          margin-bottom: 6px;
        }
        .ld-operator-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }
        .ld-operator {
          padding: 24px 28px;
          display: grid;
          grid-template-columns: 44px 1fr auto;
          align-items: center;
          gap: 18px;
        }
        .ld-op-avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(196,150,58,.22), rgba(232,184,75,.06));
          border: 1px solid rgba(196,150,58,.22);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--H);
          font-weight: 800;
          font-size: 12px;
          color: var(--gold2);
          flex-shrink: 0;
        }
        .ld-op-info { display: flex; flex-direction: column; gap: 3px; }
        .ld-op-name {
          font-family: var(--H);
          font-weight: 700;
          font-size: 14px;
          letter-spacing: -.01em;
        }
        .ld-op-role { font-size: 9px; opacity: .6; }
        .ld-op-result {
          font-family: var(--MONO);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .04em;
          color: var(--gold2);
          background: rgba(196,150,58,.08);
          border: 1px solid rgba(196,150,58,.2);
          padding: 5px 14px;
          border-radius: 100px;
          white-space: nowrap;
          text-transform: uppercase;
        }

        /* ── ROI SECTION ── */
        .ld-roi {
          padding: 100px 0;
          border-bottom: 1px solid var(--border);
          background: var(--bg1);
        }
        .ld-roi-inner {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 80px;
          align-items: center;
        }
        .ld-roi-h2 {
          font-family: var(--H);
          font-size: clamp(36px, 5vw, 68px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          margin-bottom: 20px;
        }
        .ld-roi-sub {
          font-size: 15px;
          color: var(--muted);
          line-height: 1.8;
          max-width: 440px;
          margin-bottom: 36px;
        }
        .ld-roi-chart {
          background: var(--bg);
          border: 1px solid var(--border2);
          border-radius: 14px;
          overflow: hidden;
        }
        .ld-chart-header {
          padding: 14px 20px;
          border-bottom: 1px solid var(--border);
          background: rgba(255,255,255,0.025);
        }
        .ld-chart-body {
          padding: 24px 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .ld-chart-row {
          display: grid;
          grid-template-columns: 60px 1fr 160px;
          align-items: center;
          gap: 14px;
        }
        .ld-chart-day { opacity: .6; font-size: 9px; white-space: nowrap; }
        .ld-chart-track {
          height: 6px;
          background: var(--border);
          border-radius: 3px;
          overflow: hidden;
        }
        .ld-chart-bar {
          height: 100%;
          background: linear-gradient(90deg, var(--gold), var(--gold2));
          border-radius: 3px;
          animation: ld-bar-grow .8s cubic-bezier(.16,1,.3,1) both;
        }
        @keyframes ld-bar-grow {
          from { width: 0 !important; }
        }
        .ld-chart-event {
          font-size: 11px;
          color: var(--muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .ld-chart-footer {
          padding: 10px 20px;
          border-top: 1px solid var(--border);
          background: rgba(0,0,0,0.2);
        }

        /* ── RESPONSIVE ── */
        @media (max-width: 1200px) {
          .ld-stats { grid-template-columns: repeat(3, 1fr); }
          .ld-stat:nth-child(3) { border-right: none; }
          .ld-stat:nth-child(n+4) { border-top: 1px solid var(--border); }
        }
        @media (max-width: 1100px) {
          .ld-hero-inner { grid-template-columns: 1fr 400px; gap: 48px; }
        }
        @media (max-width: 960px) {
          .ld-hero-inner { grid-template-columns: 1fr; }
          .ld-dashboard  { max-width: 520px; }
          .ld-adv-grid   { grid-template-columns: 1fr 1fr; }
          .ld-roi-inner  { grid-template-columns: 1fr; }
          .ld-chart-row  { grid-template-columns: 56px 1fr 120px; }
        }
        @media (max-width: 768px) {
          .ld-stats { grid-template-columns: repeat(2, 1fr); }
          .ld-stat:nth-child(2n) { border-right: none; }
          .ld-stat:nth-child(n+3) { border-top: 1px solid var(--border); }
          .ld-operator-grid { grid-template-columns: 1fr; }
          .ld-adv-grid { grid-template-columns: 1fr; }
          .ld-proof-header { flex-direction: column; }
          .ld-proof-count  { text-align: left; }
        }
        @media (max-width: 640px) {
          .ld-h1 { font-size: clamp(52px, 16vw, 96px); }
          .ld-stats { grid-template-columns: 1fr 1fr; }
          .ld-operator { grid-template-columns: 44px 1fr; }
          .ld-op-result { display: none; }
          .ld-chart-row { grid-template-columns: 50px 1fr; }
          .ld-chart-event { display: none; }
        }
        @media (max-width: 480px) {
          .ld-hero  { padding-top: calc(var(--nav-h) + 56px); }
          .ld-adv   { padding: 64px 0; }
          .ld-proof { padding: 64px 0; }
          .ld-roi   { padding: 64px 0; }
        }
      `}</style>
    </>
  )
}

import type { Metadata } from 'next'
import DownloadButtons from '@/components/DownloadButtons'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Stop Preparing. Start Executing. — Marcus Vance App',
  description:
    'Your system is ready. Courses, AI, tools — all in one place. Download the Marcus Vance app and run. Zero friction. Instant access. Real results.',
  robots: { index: true, follow: true },
}

const METRICS = [
  { value: '< 60s', label: 'Time to first lesson' },
  { value: '1,400+', label: 'Courses available instantly' },
  { value: 'AI', label: 'Advisor built-in' },
  { value: '90', label: 'Days to measurable results' },
]

const VALUE_BLOCKS = [
  {
    num: '01',
    title: 'Zero friction.',
    body:
      'No setup. No waiting. No onboarding calls. You download the app, log in, and your entire system is live. Courses, AI tools, live data — all ready on arrival.',
  },
  {
    num: '02',
    title: 'Instant access.',
    body:
      "Everything loads offline. Your progress syncs across devices. Whether you're on a plane or a train, the system keeps moving with you.",
  },
  {
    num: '03',
    title: 'Real results.',
    body:
      'Courses, podcasts, and AI advisor — all in one download. Apply the frameworks, track your progress, and build compounding results.',
  },
]

export default function LandingBPage() {
  return (
    <>
      {/* ── HERO ── */}
      <section className="lb-hero">
        <div className="lb-hero-inner container">
          <div className="lb-eyebrow">
            <span className="lb-dot" />
            <span className="cat-num">MARCUS VANCE — EXECUTION SYSTEM</span>
          </div>

          <h1 className="lb-h1">
            Stop<br />
            preparing.<br />
            <span className="grad-text">Start executing.</span>
          </h1>

          <p className="lb-sub">
            Your system is ready. Your courses, your AI, your tools — all in one place.
            Download and run.
          </p>

          <div className="lb-cta-wrap">
            <DownloadButtons size="lg" />
          </div>

          <p className="lb-note cat-num">Free download · Android APK · Offline-ready · No credit card required</p>
        </div>

        {/* Kinetic background lines */}
        <div className="lb-lines" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="lb-line" style={{ '--i': i } as React.CSSProperties} />
          ))}
        </div>
      </section>

      {/* ── SPEED METRICS ── */}
      <section className="lb-metrics">
        {METRICS.map((m, i) => (
          <div key={i} className="lb-metric">
            <div className="lb-metric-val grad-text">{m.value}</div>
            <div className="lb-metric-label cat-num">{m.label}</div>
          </div>
        ))}
      </section>

      {/* ── EXECUTION FRAMEWORK ── */}
      <section className="lb-framework">
        <div className="container">
          <div className="lb-framework-header">
            <span className="cat-num">EXECUTION FRAMEWORK</span>
            <div className="lb-rule" />
          </div>

          <div className="lb-framework-grid">
            <div className="lb-framework-left">
              <h2 className="lb-framework-h2">
                The gap between<br />
                knowing and doing<br />
                <span className="grad-text">ends here.</span>
              </h2>
            </div>
            <div className="lb-framework-right">
              {[
                { step: 'STEP/01', action: 'Download.', detail: 'One tap. Android APK — direct install, no Play Store required.' },
                { step: 'STEP/02', action: 'Access everything.', detail: '1,400+ courses, exclusive podcasts, AI advisor, P2P network — no paywalls.' },
                { step: 'STEP/03', action: 'Execute.', detail: 'Apply the frameworks. Run the courses. Your AI advisor handles the rest.' },
                { step: 'STEP/04', action: 'Scale.', detail: 'The system compounds. Results accelerate over time.' },
              ].map((s, i) => (
                <div key={i} className="lb-step">
                  <span className="lb-step-num cat-num">{s.step}</span>
                  <div className="lb-step-body">
                    <span className="lb-step-action">{s.action}</span>
                    <span className="lb-step-detail">{s.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── RESULTS TIMELINE ── */}
      <section className="lb-timeline">
        <div className="container">
          <div className="lb-timeline-header">
            <span className="cat-num">RESULTS TIMELINE — AVERAGE OPERATOR</span>
            <div className="lb-rule" />
          </div>
          <div className="lb-timeline-track">
            {[
              { day: 'Day 1', event: 'Download. Access everything. First lesson done.' },
              { day: 'Day 7', event: 'Framework installed. First system live.' },
              { day: 'Day 30', event: 'Consistent execution. Output increasing.' },
              { day: 'Day 90', event: '3.4× average output increase. Gap widened.' },
            ].map((t, i) => (
              <div key={i} className="lb-tl-item">
                <div className="lb-tl-day cat-num">{t.day}</div>
                <div className="lb-tl-bar">
                  <div className="lb-tl-node" />
                  {i < 3 && <div className="lb-tl-connector" />}
                </div>
                <div className="lb-tl-event">{t.event}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── THREE VALUE BLOCKS ── */}
      <section className="lb-values">
        {VALUE_BLOCKS.map((v, i) => (
          <div key={i} className="lb-value-block">
            <span className="lb-value-num cat-num">{v.num}</span>
            <h3 className="lb-value-title">{v.title}</h3>
            <p className="lb-value-body">{v.body}</p>
          </div>
        ))}
      </section>

      {/* ── FINAL CTA ── */}
      <section className="lb-final">
        <div className="container">
          <div className="lb-final-inner">
            <div className="lb-final-text">
              <span className="cat-num" style={{ display: 'block', marginBottom: 16 }}>
                DOWNLOAD NOW — FREE · ANDROID APK
              </span>
              <h2 className="lb-final-h2">
                Move faster.<br />
                <span className="grad-text">Execute faster.</span>
              </h2>
              <p className="lb-final-sub">
                The operators who win don't think longer. They move faster.
                Your system is ready. All you need to do is download it.
              </p>
            </div>
            <div className="lb-final-cta">
              <DownloadButtons size="lg" />
              <p className="cat-num" style={{ marginTop: 20, opacity: 0.4 }}>
                Android APK · No credit card required
              </p>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        /* ── HERO ── */
        .lb-hero {
          position: relative;
          padding: calc(var(--nav-h) + 100px) 0 120px;
          border-bottom: 1px solid var(--border);
          overflow: hidden;
          background: radial-gradient(ellipse 70% 60% at 50% -10%, rgba(196,150,58,0.1) 0%, transparent 65%);
        }
        .lb-hero-inner {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        .lb-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: rgba(196,150,58,0.06);
          border: 1px solid rgba(196,150,58,0.18);
          border-radius: 100px;
          padding: 6px 16px;
          margin-bottom: 48px;
        }
        .lb-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--gold2);
          animation: lb-pulse 2s ease-in-out infinite;
          flex-shrink: 0;
        }
        @keyframes lb-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: .4; transform: scale(.7); }
        }
        .lb-h1 {
          font-family: var(--H);
          font-size: clamp(72px, 13vw, 180px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.86;
          margin-bottom: 40px;
          max-width: 900px;
        }
        .lb-sub {
          font-size: clamp(16px, 2vw, 20px);
          color: var(--muted);
          line-height: 1.75;
          max-width: 520px;
          margin-bottom: 48px;
        }
        .lb-cta-wrap {
          margin-bottom: 24px;
          display: flex;
          justify-content: center;
        }
        .lb-note { opacity: .45; }

        /* Kinetic background lines */
        .lb-lines {
          position: absolute;
          inset: 0;
          z-index: 1;
          overflow: hidden;
          pointer-events: none;
        }
        .lb-line {
          position: absolute;
          left: calc(var(--i) * 13%);
          top: 0;
          bottom: 0;
          width: 1px;
          background: linear-gradient(to bottom, transparent, rgba(196,150,58,0.08), transparent);
          animation: lb-line-slide 8s linear infinite;
          animation-delay: calc(var(--i) * 0.7s);
        }
        @keyframes lb-line-slide {
          0%   { transform: translateY(-100%); opacity: 0; }
          20%  { opacity: 1; }
          80%  { opacity: 1; }
          100% { transform: translateY(100%); opacity: 0; }
        }

        /* ── METRICS ── */
        .lb-metrics {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          border-bottom: 1px solid var(--border);
          background: var(--bg1);
        }
        .lb-metric {
          padding: 44px var(--page-px);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .lb-metric:last-child { border-right: none; }
        .lb-metric-val {
          font-family: var(--H);
          font-size: clamp(36px, 5vw, 64px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 1;
        }
        .lb-metric-label { opacity: .65; }

        /* ── FRAMEWORK ── */
        .lb-framework {
          border-bottom: 1px solid var(--border);
          padding: 100px 0;
        }
        .lb-framework-header {
          display: flex;
          align-items: center;
          gap: 24px;
          margin-bottom: 72px;
        }
        .lb-rule { flex: 1; height: 1px; background: var(--border); }
        .lb-framework-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 80px;
          align-items: start;
        }
        .lb-framework-h2 {
          font-family: var(--H);
          font-size: clamp(36px, 5vw, 68px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          position: sticky;
          top: calc(var(--nav-h) + 40px);
        }
        .lb-step {
          display: grid;
          grid-template-columns: 120px 1fr;
          gap: 24px;
          align-items: start;
          padding: 28px 0;
          border-bottom: 1px solid var(--border);
        }
        .lb-step:first-child { padding-top: 0; }
        .lb-step:last-child  { border-bottom: none; padding-bottom: 0; }
        .lb-step-num { padding-top: 3px; opacity: .6; }
        .lb-step-body { display: flex; flex-direction: column; gap: 6px; }
        .lb-step-action {
          font-family: var(--H);
          font-size: clamp(22px, 2.5vw, 32px);
          font-weight: 900;
          letter-spacing: -0.03em;
          line-height: 1.1;
        }
        .lb-step-detail {
          font-size: 14px;
          color: var(--muted);
          line-height: 1.7;
        }

        /* ── TIMELINE ── */
        .lb-timeline {
          border-bottom: 1px solid var(--border);
          padding: 80px 0;
          background: var(--bg1);
        }
        .lb-timeline-header {
          display: flex;
          align-items: center;
          gap: 24px;
          margin-bottom: 64px;
        }
        .lb-timeline-track {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0;
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
          background: var(--border);
        }
        .lb-tl-item {
          background: var(--bg1);
          padding: 36px 28px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .lb-tl-day { color: var(--gold2); opacity: 1; }
        .lb-tl-bar {
          display: flex;
          align-items: center;
          gap: 0;
        }
        .lb-tl-node {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: var(--gold2);
          border: 2px solid var(--bg1);
          outline: 1px solid rgba(196,150,58,0.4);
          flex-shrink: 0;
        }
        .lb-tl-connector {
          flex: 1;
          height: 1px;
          background: rgba(196,150,58,0.2);
        }
        .lb-tl-event {
          font-size: 14px;
          color: var(--fg2);
          line-height: 1.6;
        }

        /* ── VALUE BLOCKS ── */
        .lb-values {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          border-bottom: 1px solid var(--border);
          background: var(--bg);
        }
        .lb-value-block {
          padding: 60px 48px;
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 16px;
          position: relative;
        }
        .lb-value-block:last-child { border-right: none; }
        .lb-value-block::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, var(--gold), transparent);
          opacity: 0;
          transition: opacity .3s;
        }
        .lb-value-block:hover::before { opacity: 1; }
        .lb-value-num { opacity: .5; }
        .lb-value-title {
          font-family: var(--H);
          font-size: clamp(26px, 3vw, 42px);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1.05;
        }
        .lb-value-body {
          font-size: 14px;
          color: var(--muted);
          line-height: 1.8;
          max-width: 320px;
        }

        /* ── FINAL CTA ── */
        .lb-final {
          padding: 120px 0;
          border-bottom: 1px solid var(--border);
          background: radial-gradient(ellipse 80% 60% at 50% 100%, rgba(196,150,58,0.07) 0%, transparent 65%);
        }
        .lb-final-inner {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 80px;
          align-items: center;
        }
        .lb-final-h2 {
          font-family: var(--H);
          font-size: clamp(44px, 7vw, 96px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 0.9;
          margin-bottom: 24px;
        }
        .lb-final-sub {
          font-size: 16px;
          color: var(--muted);
          line-height: 1.8;
          max-width: 440px;
        }

        /* ── RESPONSIVE ── */
        @media (max-width: 1000px) {
          .lb-framework-grid { grid-template-columns: 1fr; gap: 48px; }
          .lb-framework-h2   { position: static; }
          .lb-final-inner    { grid-template-columns: 1fr; gap: 48px; }
          .lb-timeline-track { grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 900px) {
          .lb-metrics { grid-template-columns: repeat(2, 1fr); }
          .lb-metric:nth-child(2) { border-right: none; }
        }
        @media (max-width: 768px) {
          .lb-values { grid-template-columns: 1fr; }
          .lb-value-block { border-right: none; border-bottom: 1px solid var(--border); }
          .lb-value-block:last-child { border-bottom: none; }
          .lb-timeline-track { grid-template-columns: 1fr; }
          .lb-tl-connector { display: none; }
        }
        @media (max-width: 640px) {
          .lb-h1 { font-size: clamp(60px, 18vw, 120px); }
          .lb-metrics { grid-template-columns: 1fr 1fr; }
          .lb-metric { padding: 32px 24px; }
          .lb-metric:nth-child(2n) { border-right: none; }
          .lb-metric:nth-child(n+3) { border-top: 1px solid var(--border); }
          .lb-value-block { padding: 40px 28px; }
          .lb-step { grid-template-columns: 100px 1fr; }
        }
        @media (max-width: 480px) {
          .lb-framework { padding: 64px 0; }
          .lb-hero { padding-bottom: 80px; }
          .lb-final { padding: 80px 0; }
        }
      `}</style>
    </>
  )
}

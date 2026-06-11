'use client'
import { useEffect, useRef, useState } from 'react'
import DownloadButtons from '@/components/DownloadButtons'

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect() } },
      { threshold }
    )
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [threshold])
  return [ref, inView] as const
}

function useCountUp(target: number, duration = 1600, active = false) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!active) return
    let f = 0
    const n = Math.ceil(duration / 16)
    const timer = setInterval(() => {
      f++
      const p = 1 - Math.pow(1 - f / n, 4)
      setV(Math.round(target * p))
      if (f >= n) { setV(target); clearInterval(timer) }
    }, 16)
    return () => clearInterval(timer)
  }, [active, target, duration])
  return v
}

const MQ = ['EXECUTE', 'DOWNLOAD', 'ACCELERATE', 'SCALE', 'OPERATE', 'DOMINATE', 'COMPOUND', 'BUILD', 'WIN', 'GROW']

export default function LandingB() {
  const [mouse, setMouse] = useState({ x: 50, y: 50 })
  const [metricsRef, metricsInView] = useInView()
  const [stepsRef, stepsInView] = useInView()
  const [tlRef, tlInView] = useInView()
  const v1 = useCountUp(1400, 1600, metricsInView)
  const v2 = useCountUp(60, 1200, metricsInView)
  const v3 = useCountUp(90, 1400, metricsInView)
  const v4 = useCountUp(340, 1800, metricsInView)

  useEffect(() => {
    const h = (e: MouseEvent) => setMouse({ x: (e.clientX / window.innerWidth) * 100, y: (e.clientY / window.innerHeight) * 100 })
    window.addEventListener('mousemove', h, { passive: true })
    return () => window.removeEventListener('mousemove', h)
  }, [])

  const steps = [
    { n: '01', title: 'Download.', sub: 'One tap. Android APK — direct install, no Play Store required. You\'re live in under 60 seconds.' },
    { n: '02', title: 'Access everything.', sub: '1,400+ courses, exclusive podcasts, AI advisor, P2P network — zero paywalls once you\'re in.' },
    { n: '03', title: 'Execute daily.', sub: 'Apply the frameworks. Your AI advisor optimizes the path and compounds your results automatically.' },
    { n: '04', title: 'Scale.', sub: 'The system compounds. Results accelerate. Your output multiplies with every day of execution.' },
  ]

  const values = [
    { n: '01', title: 'Zero friction.', body: 'No setup. No waiting. No onboarding calls. You download the app, log in, and your entire system is live. Courses, AI tools, live data — all ready on arrival.' },
    { n: '02', title: 'Instant access.', body: 'Everything loads offline. Your progress syncs across devices. Whether you\'re on a plane or a train, the system keeps moving with you.' },
    { n: '03', title: 'Real results.', body: 'Courses, podcasts, and AI advisor — all in one download. Apply the frameworks, track your progress, and build compounding results.' },
  ]

  const timeline = [
    { day: 'Day 1', pct: 12, event: 'Download. Access everything. First lesson done.' },
    { day: 'Day 7', pct: 35, event: 'Framework installed. First system live.' },
    { day: 'Day 30', pct: 62, event: 'Consistent execution. Output increasing.' },
    { day: 'Day 90', pct: 100, event: '3.4× average output increase.' },
  ]

  return (
    <>
      {/* ── HERO ── */}
      <section className="b-hero">
        <div className="b-glow" style={{ left: `${mouse.x}%`, top: `${mouse.y}%` }} />
        <div className="b-grid" aria-hidden />
        <div className="b-scan" aria-hidden />
        <div className="b-hero-inner container">
          <div className="b-badge">
            <span className="b-badge-dot" />
            <span className="cat-num">MARCUS VANCE · EXECUTION SYSTEM · ONLINE</span>
          </div>
          <h1 className="b-h1">
            <span className="b-h1-line">Stop</span>
            <span className="b-h1-line">preparing.</span>
            <span className="b-h1-line grad-text">Start executing.</span>
          </h1>
          <p className="b-hero-sub">
            Your system is ready. Courses, AI, tools — all in one place.
            Download and run. Zero friction. Instant access. Real results.
          </p>
          <div className="b-hero-cta">
            <DownloadButtons size="lg" />
            <p className="cat-num b-hero-note">Free download · Android APK · Offline-ready · No credit card required</p>
          </div>
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <div className="b-marquee-wrap" aria-hidden>
        <div className="b-marquee">
          {[...MQ, ...MQ, ...MQ, ...MQ].map((item, i) => (
            <span key={i} className="b-mq-item">
              <span className="b-mq-dot">◆</span>{item}
            </span>
          ))}
        </div>
      </div>

      {/* ── METRICS ── */}
      <section className="b-metrics">
        <div ref={metricsRef as React.RefObject<HTMLDivElement>} className="b-metrics-grid">
          {[
            { val: v1, suffix: '+', label: 'Courses', sub: 'available on download' },
            { val: v2, suffix: 's', label: 'To first lesson', sub: 'from install' },
            { val: v3, suffix: '', label: 'Days to results', sub: 'average operator' },
            { val: v4, suffix: '%', label: 'Output increase', sub: '90-day avg' },
          ].map((m, i) => (
            <div key={i} className="b-metric">
              <div className="b-metric-val grad-text">{m.val.toLocaleString()}{m.suffix}</div>
              <div className="b-metric-label">{m.label}</div>
              <div className="b-metric-sub cat-num">{m.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── STEPS ── */}
      <section className="b-steps">
        <div ref={stepsRef as React.RefObject<HTMLDivElement>} className="container">
          <div className="b-section-head">
            <span className="cat-num">EXECUTION PATH — 4 STEPS</span>
            <div className="b-rule" />
          </div>
          <div className="b-steps-layout">
            <div className="b-steps-sticky">
              <h2 className="b-steps-h2">
                The gap between<br />
                knowing and doing<br />
                <span className="grad-text">ends here.</span>
              </h2>
              <div className="b-steps-decor">
                <div className="b-steps-circle b-steps-circle--1" />
                <div className="b-steps-circle b-steps-circle--2" />
              </div>
            </div>
            <div className="b-steps-list">
              {steps.map((s, i) => (
                <div
                  key={i}
                  className="b-step"
                  style={{
                    animationDelay: `${i * 0.13}s`,
                    animationPlayState: stepsInView ? 'running' : 'paused',
                  } as React.CSSProperties}
                >
                  <div className="b-step-aside">
                    <span className="cat-num b-step-num">{s.n}</span>
                    {i < steps.length - 1 && <div className="b-step-connector" />}
                  </div>
                  <div className="b-step-body">
                    <h3 className="b-step-title">{s.title}</h3>
                    <p className="b-step-sub">{s.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TIMELINE ── */}
      <section className="b-tl-section">
        <div ref={tlRef as React.RefObject<HTMLDivElement>} className="container">
          <div className="b-section-head">
            <span className="cat-num">RESULTS TIMELINE · AVERAGE OPERATOR</span>
            <div className="b-rule" />
          </div>
          <div className="b-tl-grid">
            {timeline.map((t, i) => (
              <div key={i} className="b-tl-card">
                <div className="b-tl-bar-col">
                  <div
                    className="b-tl-fill"
                    style={{ height: tlInView ? `${t.pct}%` : '0%', transitionDelay: `${i * 0.18}s` } as React.CSSProperties}
                  />
                </div>
                <div className="b-tl-info">
                  <span className="cat-num b-tl-day">{t.day}</span>
                  <p className="b-tl-event">{t.event}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── VALUE BLOCKS ── */}
      <section className="b-values-section">
        <div className="b-values-grid">
          {values.map((v, i) => (
            <div key={i} className="b-value">
              <div className="b-value-topbar" />
              <span className="cat-num b-value-n">{v.n}</span>
              <h3 className="b-value-title">{v.title}</h3>
              <p className="b-value-body">{v.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="b-cta">
        <div className="b-cta-glow" />
        <div className="container b-cta-inner">
          <div>
            <span className="cat-num" style={{ display: 'block', marginBottom: 20, color: 'var(--gold2)' }}>
              DOWNLOAD NOW — FREE · ANDROID APK
            </span>
            <h2 className="b-cta-h2">
              Move faster.<br />
              <span className="grad-text">Execute faster.</span>
            </h2>
            <p className="b-cta-sub">
              The operators who win don't think longer. They move faster.
              Your system is ready. All you need to do is download it.
            </p>
          </div>
          <div className="b-cta-right">
            <DownloadButtons size="lg" />
            <p className="cat-num" style={{ marginTop: 20, opacity: .4 }}>
              Android APK · No credit card required
            </p>
          </div>
        </div>
      </section>

      <style>{`
        /* HERO */
        .b-hero {
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          overflow: hidden;
          border-bottom: 1px solid var(--border);
        }
        .b-glow {
          position: absolute;
          width: 900px; height: 900px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(196,150,58,0.13) 0%, transparent 55%);
          transform: translate(-50%,-50%);
          pointer-events: none;
          transition: left .09s ease, top .09s ease;
          z-index: 0;
        }
        .b-grid {
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
          background-size: 80px 80px;
          z-index: 0;
        }
        .b-scan {
          position: absolute; inset: 0;
          background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.025) 2px, rgba(0,0,0,0.025) 4px);
          pointer-events: none; z-index: 1;
        }
        .b-hero-inner {
          position: relative; z-index: 2;
          padding-top: calc(var(--nav-h) + 90px);
          padding-bottom: 110px;
          display: flex; flex-direction: column; align-items: flex-start;
        }
        .b-badge {
          display: inline-flex; align-items: center; gap: 10px;
          padding: 7px 18px;
          border: 1px solid rgba(196,150,58,0.22);
          background: rgba(196,150,58,0.05);
          border-radius: 100px;
          margin-bottom: 56px;
        }
        .b-badge-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #3fb950; flex-shrink: 0;
          animation: b-pulse 2.2s ease-in-out infinite;
        }
        @keyframes b-pulse {
          0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(63,185,80,0.5); }
          60% { box-shadow: 0 0 0 8px rgba(63,185,80,0); }
        }
        .b-h1 {
          font-family: var(--H); font-weight: 900;
          letter-spacing: -0.055em; line-height: 0.87;
          margin-bottom: 48px;
          display: flex; flex-direction: column;
        }
        .b-h1-line {
          font-size: clamp(72px, 15vw, 210px);
          display: block;
          animation: b-slide-up .75s cubic-bezier(.16,1,.3,1) both;
        }
        .b-h1-line:nth-child(1) { animation-delay: .04s; }
        .b-h1-line:nth-child(2) { animation-delay: .11s; }
        .b-h1-line:nth-child(3) { animation-delay: .18s; }
        @keyframes b-slide-up {
          from { opacity: 0; transform: translateY(48px) skewY(1deg); }
          to   { opacity: 1; transform: none; }
        }
        .b-hero-sub {
          font-size: clamp(16px, 2vw, 20px);
          color: var(--muted); line-height: 1.8;
          max-width: 520px; margin-bottom: 52px;
          animation: b-slide-up .75s .32s cubic-bezier(.16,1,.3,1) both;
        }
        .b-hero-cta {
          display: flex; flex-direction: column; gap: 20px;
          animation: b-slide-up .75s .44s cubic-bezier(.16,1,.3,1) both;
        }
        .b-hero-note { opacity: .4; }

        /* MARQUEE */
        .b-marquee-wrap {
          overflow: hidden;
          border-bottom: 1px solid var(--border);
          background: var(--bg1);
          padding: 16px 0;
        }
        .b-marquee {
          display: flex; width: max-content;
          animation: b-mq 32s linear infinite;
        }
        .b-marquee-wrap:hover .b-marquee { animation-play-state: paused; }
        @keyframes b-mq { to { transform: translateX(-25%); } }
        .b-mq-item {
          display: inline-flex; align-items: center; gap: 14px;
          padding: 0 24px;
          font-family: var(--H); font-size: 11px;
          font-weight: 800; letter-spacing: .2em;
          text-transform: uppercase; color: rgba(255,255,255,0.28);
          white-space: nowrap; transition: color .2s;
        }
        .b-mq-item:hover { color: var(--gold2); }
        .b-mq-dot { font-size: 7px; color: var(--gold); opacity: .7; }

        /* METRICS */
        .b-metrics { border-bottom: 1px solid var(--border); }
        .b-metrics-grid {
          display: grid; grid-template-columns: repeat(4, 1fr);
          background: var(--border); gap: 1px;
        }
        .b-metric {
          background: var(--bg);
          padding: 60px 48px;
          display: flex; flex-direction: column; gap: 8px;
          transition: background .3s;
          cursor: default;
        }
        .b-metric:hover { background: var(--bg1); }
        .b-metric-val {
          font-family: var(--H); font-size: clamp(48px, 6.5vw, 88px);
          font-weight: 900; letter-spacing: -0.055em; line-height: 1;
        }
        .b-metric-label {
          font-family: var(--H); font-size: 15px;
          font-weight: 700; letter-spacing: -.01em; color: var(--fg);
          margin-top: 4px;
        }
        .b-metric-sub { opacity: .5; font-size: 10px; }

        /* STEPS */
        .b-steps {
          padding: 130px 0;
          border-bottom: 1px solid var(--border);
          background: var(--bg1);
        }
        .b-section-head {
          display: flex; align-items: center; gap: 24px;
          margin-bottom: 80px;
        }
        .b-rule { flex: 1; height: 1px; background: var(--border); }
        .b-steps-layout {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 100px; align-items: start;
        }
        .b-steps-sticky {
          position: sticky; top: calc(var(--nav-h) + 48px);
        }
        .b-steps-h2 {
          font-family: var(--H);
          font-size: clamp(36px, 5vw, 64px);
          font-weight: 900; letter-spacing: -0.048em; line-height: 1.02;
          margin-bottom: 48px;
        }
        .b-steps-decor {
          position: relative; height: 120px;
        }
        .b-steps-circle {
          position: absolute; border-radius: 50%;
          border: 1px solid rgba(196,150,58,0.12);
        }
        .b-steps-circle--1 { width: 120px; height: 120px; top: 0; left: 0; }
        .b-steps-circle--2 { width: 72px; height: 72px; top: 24px; left: 24px; background: rgba(196,150,58,0.04); }
        .b-steps-list { display: flex; flex-direction: column; }
        .b-step {
          display: grid; grid-template-columns: 56px 1fr;
          gap: 28px; padding: 36px 0;
          border-bottom: 1px solid var(--border);
          opacity: 0;
          animation: b-step-in .65s cubic-bezier(.16,1,.3,1) both;
        }
        .b-step:first-child { padding-top: 0; }
        .b-step:last-child { border-bottom: none; padding-bottom: 0; }
        @keyframes b-step-in {
          from { opacity: 0; transform: translateX(28px); }
          to   { opacity: 1; transform: none; }
        }
        .b-step-aside {
          display: flex; flex-direction: column;
          align-items: center; gap: 12px; padding-top: 3px;
        }
        .b-step-num { color: var(--gold2) !important; }
        .b-step-connector {
          width: 1px; flex: 1;
          background: linear-gradient(to bottom, rgba(196,150,58,0.35), transparent);
          min-height: 24px;
        }
        .b-step-title {
          font-family: var(--H);
          font-size: clamp(22px, 2.8vw, 36px);
          font-weight: 900; letter-spacing: -0.035em; line-height: 1.05;
          margin-bottom: 10px;
        }
        .b-step-sub { font-size: 14px; color: var(--muted); line-height: 1.8; }

        /* TIMELINE */
        .b-tl-section {
          padding: 130px 0;
          border-bottom: 1px solid var(--border);
          background: var(--bg);
        }
        .b-tl-grid {
          display: grid; grid-template-columns: repeat(4, 1fr);
          background: var(--border); gap: 1px;
          border-radius: 16px; overflow: hidden;
        }
        .b-tl-card {
          background: var(--bg);
          padding: 48px 36px;
          display: flex; flex-direction: column; gap: 28px;
          transition: background .3s;
          cursor: default;
        }
        .b-tl-card:hover { background: var(--bg1); }
        .b-tl-bar-col {
          height: 100px;
          display: flex; align-items: flex-end;
        }
        .b-tl-fill {
          width: 100%;
          background: linear-gradient(to top, var(--gold), rgba(196,150,58,0.15));
          border-radius: 6px 6px 0 0;
          transition: height .9s cubic-bezier(.16,1,.3,1);
          position: relative;
        }
        .b-tl-fill::after {
          content: '';
          position: absolute; top: -1px; left: 0; right: 0;
          height: 2px;
          background: var(--gold2);
          box-shadow: 0 0 10px var(--gold2);
          border-radius: 2px;
        }
        .b-tl-day { color: var(--gold2); display: block; margin-bottom: 4px; }
        .b-tl-event { font-size: 13px; color: var(--fg2); line-height: 1.7; }

        /* VALUES */
        .b-values-section { border-bottom: 1px solid var(--border); background: var(--bg1); }
        .b-values-grid {
          display: grid; grid-template-columns: repeat(3, 1fr);
          background: var(--border); gap: 1px;
        }
        .b-value {
          background: var(--bg1);
          padding: 68px 56px;
          display: flex; flex-direction: column; gap: 20px;
          position: relative; overflow: hidden;
          transition: background .3s;
          cursor: default;
        }
        .b-value:hover { background: var(--bg2); }
        .b-value-topbar {
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, var(--gold), var(--gold2), transparent);
          transform: scaleX(0); transform-origin: left;
          transition: transform .55s cubic-bezier(.16,1,.3,1);
        }
        .b-value:hover .b-value-topbar { transform: scaleX(1); }
        .b-value-n { opacity: .4; }
        .b-value-title {
          font-family: var(--H); font-size: clamp(28px, 3.5vw, 48px);
          font-weight: 900; letter-spacing: -0.04em; line-height: 1.0;
        }
        .b-value-body { font-size: 14px; color: var(--muted); line-height: 1.85; }

        /* CTA */
        .b-cta {
          position: relative; padding: 150px 0; overflow: hidden;
          border-bottom: 1px solid var(--border);
        }
        .b-cta-glow {
          position: absolute; bottom: -200px; left: 50%;
          transform: translateX(-50%);
          width: 1000px; height: 700px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(196,150,58,0.09) 0%, transparent 60%);
          pointer-events: none;
        }
        .b-cta-inner {
          position: relative; z-index: 1;
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 80px; align-items: center;
        }
        .b-cta-h2 {
          font-family: var(--H);
          font-size: clamp(48px, 8.5vw, 120px);
          font-weight: 900; letter-spacing: -0.055em; line-height: 0.87;
          margin-bottom: 28px;
        }
        .b-cta-sub {
          font-size: 16px; color: var(--muted);
          line-height: 1.8; max-width: 440px;
        }
        .b-cta-right { display: flex; flex-direction: column; align-items: flex-start; }

        /* RESPONSIVE */
        @media (max-width: 1100px) {
          .b-steps-layout { grid-template-columns: 1fr; gap: 64px; }
          .b-steps-sticky { position: static; }
          .b-cta-inner    { grid-template-columns: 1fr; gap: 60px; }
        }
        @media (max-width: 900px) {
          .b-metrics-grid { grid-template-columns: repeat(2, 1fr); }
          .b-tl-grid      { grid-template-columns: repeat(2, 1fr); }
          .b-values-grid  { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .b-h1-line { font-size: clamp(58px, 17vw, 120px); }
          .b-metric  { padding: 36px 28px; }
          .b-tl-grid { grid-template-columns: 1fr; }
          .b-value   { padding: 44px 32px; }
        }
        @media (max-width: 480px) {
          .b-hero-inner { padding-top: calc(var(--nav-h) + 56px); padding-bottom: 72px; }
          .b-steps      { padding: 80px 0; }
          .b-tl-section { padding: 80px 0; }
          .b-cta        { padding: 96px 0; }
        }
      `}</style>
    </>
  )
}

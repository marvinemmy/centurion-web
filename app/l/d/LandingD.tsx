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

const MQ = ['YOUR COMPETITORS AREN\'T WAITING', 'EVERY SECOND COUNTS', 'THE GAP WIDENS', 'DOWNLOAD NOW', 'EXECUTE TODAY']

const BARS = [
  { day: 'Day 1',  pct: 12, label: 'Download + first access' },
  { day: 'Day 14', pct: 28, label: 'First system live' },
  { day: 'Day 30', pct: 51, label: 'Consistent execution' },
  { day: 'Day 60', pct: 74, label: 'Compound effects begin' },
  { day: 'Day 90', pct: 100, label: '3.4× avg output increase' },
]

const ADVANTAGES = [
  {
    n: '01', kpi: '+340%', kpiLabel: 'avg output',
    title: 'Operate smarter.',
    body: 'AI handles the repetitive. You focus on the strategic. Every tool, every course, every system — engineered to eliminate wasted time and amplify high-value output.',
  },
  {
    n: '02', kpi: '90', kpiLabel: 'days to execute',
    title: 'Grow faster.',
    body: 'Proven frameworks built into every course. No experimentation tax. No years of trial and error. The path is documented — download and follow it.',
  },
  {
    n: '03', kpi: '1,400+', kpiLabel: 'hrs of training',
    title: 'Increase output.',
    body: 'The platform compounds. More courses completed means better decisions. Better decisions mean faster growth. The system is designed to build on itself — automatically.',
  },
]

const CATEGORIES = [
  { icon: '◈', label: 'Marketing & Funnels', count: '340+' },
  { icon: '⬡', label: 'Business Systems',    count: '280+' },
  { icon: '◎', label: 'Mindset & Leadership', count: '190+' },
  { icon: '▦', label: 'AI & Technology',       count: '220+' },
  { icon: '◉', label: 'Content Creation',      count: '160+' },
  { icon: '✦', label: 'Sales & Conversion',    count: '210+' },
]

export default function LandingD() {
  const [gapSeconds, setGapSeconds] = useState(0)
  const [metricsRef, metricsInView] = useInView()
  const [advRef, advInView] = useInView()
  const [chartRef, chartInView] = useInView()

  const v1 = useCountUp(1400, 1600, metricsInView)
  const v2 = useCountUp(90, 1400, metricsInView)
  const v3 = useCountUp(340, 1800, metricsInView)

  // Gap counter — every second you don't download, the gap grows
  useEffect(() => {
    const t = setInterval(() => setGapSeconds(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [])

  const gapMinutes = Math.floor(gapSeconds / 60)
  const gapSecs = gapSeconds % 60
  const gapDisplay = gapSeconds < 60
    ? `${gapSeconds}s`
    : `${gapMinutes}m ${String(gapSecs).padStart(2, '0')}s`

  return (
    <>
      {/* ── HERO ── */}
      <section className="d-hero">
        <div className="d-hero-bg" />
        <div className="container d-hero-layout">
          <div className="d-hero-text">
            <div className="d-badge">
              <span className="d-badge-dot" />
              <span className="cat-num">LIVE — 1,400+ COURSES · AI ADVISOR ACTIVE</span>
            </div>
            <h1 className="d-h1">
              <span className="d-h1-line">Your competitors</span>
              <span className="d-h1-line">aren't</span>
              <span className="d-h1-line grad-text">waiting.</span>
            </h1>
            <p className="d-hero-sub">
              1,400+ premium courses, exclusive podcasts, and a built-in AI advisor —
              all in your pocket. The gap between you and the competition
              widens every day you wait.
            </p>
            <DownloadButtons size="lg" />
            <p className="cat-num d-hero-note">Free download · Android APK · No credit card required</p>
          </div>

          {/* GAP counter widget */}
          <div className="d-gap-widget">
            <div className="d-gap-header">
              <span className="d-gap-dot" />
              <span className="cat-num" style={{ color: 'var(--gold2)' }}>GAP WIDENING — LIVE</span>
            </div>
            <div className="d-gap-body">
              <div className="d-gap-label cat-num">Time since you landed this page</div>
              <div className="d-gap-clock">{gapDisplay}</div>
              <div className="d-gap-sub cat-num">
                Every second, operators using the system are compounding their advantage
              </div>
            </div>
            <div className="d-gap-track">
              <div
                className="d-gap-fill"
                style={{ width: `${Math.min((gapSeconds / 120) * 100, 100)}%` } as React.CSSProperties}
              />
            </div>
            <div className="d-gap-stats">
              {[
                { val: '1,400+', label: 'Courses' },
                { val: 'AI', label: 'Advisor' },
                { val: 'P2P', label: 'Network' },
                { val: '0', label: 'CC required' },
              ].map((s, i) => (
                <div key={i} className="d-gap-stat">
                  <span className="d-gap-stat-val grad-text">{s.val}</span>
                  <span className="cat-num d-gap-stat-label">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <div className="d-mq-wrap" aria-hidden>
        <div className="d-mq">
          {[...MQ, ...MQ, ...MQ, ...MQ].map((item, i) => (
            <span key={i} className="d-mq-item">
              <span className="d-mq-sep">·</span>{item}
            </span>
          ))}
        </div>
      </div>

      {/* ── METRICS ── */}
      <section className="d-metrics">
        <div ref={metricsRef as React.RefObject<HTMLDivElement>} className="d-metrics-grid">
          {[
            { val: `${v1.toLocaleString()}+`, label: 'Premium courses', sub: 'across all disciplines' },
            { val: `${v2}`, label: 'Days to results', sub: 'average operator' },
            { val: `${v3}%`, label: 'Output increase', sub: '90-day avg' },
            { val: 'P2P', label: 'Distributed network', sub: 'you own your node' },
            { val: '0', label: 'Credit card', sub: 'free to download' },
            { val: '100%', label: 'Offline-capable', sub: 'learn anywhere' },
          ].map((m, i) => (
            <div key={i} className="d-metric">
              <div className="d-metric-val grad-text">{m.val}</div>
              <div className="d-metric-label">{m.label}</div>
              <div className="d-metric-sub cat-num">{m.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── ADVANTAGES ── */}
      <section className="d-adv-section">
        <div ref={advRef as React.RefObject<HTMLDivElement>} className="container">
          <div className="d-section-head">
            <span className="cat-num">COMPETITIVE ADVANTAGE — WHAT THE SYSTEM DELIVERS</span>
            <div className="d-rule" />
          </div>
          <div className="d-adv-grid">
            {ADVANTAGES.map((a, i) => (
              <div
                key={i}
                className="d-adv glass-card"
                style={{ animationDelay: `${i * 0.14}s`, animationPlayState: advInView ? 'running' : 'paused' } as React.CSSProperties}
              >
                <div className="d-adv-top">
                  <span className="cat-num" style={{ opacity: .45 }}>{a.n}</span>
                  <div className="d-kpi">
                    <span className="d-kpi-val grad-text">{a.kpi}</span>
                    <span className="cat-num d-kpi-label">{a.kpiLabel}</span>
                  </div>
                </div>
                <h3 className="d-adv-title">{a.title}</h3>
                <p className="d-adv-body">{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BAR CHART ── */}
      <section className="d-chart-section">
        <div ref={chartRef as React.RefObject<HTMLDivElement>} className="container">
          <div className="d-section-head">
            <span className="cat-num">OUTPUT TRAJECTORY — 90 DAYS</span>
            <div className="d-rule" />
          </div>
          <div className="d-chart-layout">
            <div className="d-chart-left">
              <h2 className="d-chart-h2">
                The gap widens<br />
                <span className="grad-text">every day you wait.</span>
              </h2>
              <p className="d-chart-sub">
                Every operator running the system is compounding their advantage.
                Each day of execution extends the lead over those who haven't started.
              </p>
              <DownloadButtons size="lg" />
            </div>
            <div className="d-chart-right">
              <div className="d-chart-bars">
                {BARS.map((b, i) => (
                  <div key={i} className="d-bar-row">
                    <span className="cat-num d-bar-day">{b.day}</span>
                    <div className="d-bar-track">
                      <div
                        className="d-bar-fill"
                        style={{ width: chartInView ? `${b.pct}%` : '0%', transitionDelay: `${i * 0.15}s` } as React.CSSProperties}
                      />
                      <span className="d-bar-pct">{b.pct}%</span>
                    </div>
                    <span className="d-bar-label">{b.label}</span>
                  </div>
                ))}
              </div>
              <div className="d-chart-foot cat-num">
                Based on average operator data · 12,400+ users
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section className="d-cats-section">
        <div className="container">
          <div className="d-section-head">
            <span className="cat-num">WHAT&apos;S INCLUDED — ALL CATEGORIES</span>
            <div className="d-rule" />
            <span className="cat-num" style={{ opacity: .5, whiteSpace: 'nowrap' }}>1,400+ COURSES</span>
          </div>
          <div className="d-cats-grid">
            {CATEGORIES.map((c, i) => (
              <div key={i} className="d-cat">
                <span className="d-cat-icon">{c.icon}</span>
                <div className="d-cat-info">
                  <span className="d-cat-label">{c.label}</span>
                  <span className="cat-num d-cat-count">{c.count} courses</span>
                </div>
                <span className="d-cat-arrow">→</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="d-cta">
        <div className="d-cta-glow" />
        <div className="container d-cta-inner">
          <div className="d-cta-urgency">
            <span className="d-urgency-dot" />
            <span className="cat-num">YOUR COMPETITION DOWNLOADED. WILL YOU?</span>
          </div>
          <h2 className="d-cta-h2">
            Stop watching.<br />
            <span className="grad-text">Start winning.</span>
          </h2>
          <p className="d-cta-sub">
            1,400+ courses. AI advisor. P2P network. All free to download. No credit card.
            The only variable left is whether you act now or later.
          </p>
          <DownloadButtons size="lg" />
          <p className="cat-num" style={{ marginTop: 20, opacity: .38 }}>
            Free download · Android APK · Offline-ready
          </p>
        </div>
      </section>

      <style>{`
        /* HERO */
        .d-hero {
          position: relative;
          padding: calc(var(--nav-h) + 90px) 0 90px;
          border-bottom: 1px solid var(--border);
          overflow: hidden;
        }
        .d-hero-bg {
          position: absolute; inset: 0;
          background: radial-gradient(ellipse 60% 80% at 80% 50%, rgba(196,150,58,0.08) 0%, transparent 65%);
          pointer-events: none;
        }
        .d-hero-layout {
          position: relative; z-index: 1;
          display: grid; grid-template-columns: 1fr 480px;
          gap: 80px; align-items: center;
        }
        .d-badge {
          display: inline-flex; align-items: center; gap: 10px;
          padding: 7px 18px;
          border: 1px solid rgba(196,150,58,0.22);
          background: rgba(196,150,58,0.05);
          border-radius: 100px; margin-bottom: 44px; width: fit-content;
        }
        .d-badge-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #3fb950; flex-shrink: 0;
          animation: d-pulse 2s ease-in-out infinite;
        }
        @keyframes d-pulse {
          0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(63,185,80,0.5); }
          60% { box-shadow: 0 0 0 8px rgba(63,185,80,0); }
        }
        .d-h1 {
          font-family: var(--H); font-weight: 900;
          letter-spacing: -0.055em; line-height: 0.87;
          margin-bottom: 36px;
          display: flex; flex-direction: column;
        }
        .d-h1-line {
          font-size: clamp(56px, 9.5vw, 130px);
          display: block;
          animation: d-up .75s cubic-bezier(.16,1,.3,1) both;
        }
        .d-h1-line:nth-child(1) { animation-delay: .06s; }
        .d-h1-line:nth-child(2) { animation-delay: .13s; }
        .d-h1-line:nth-child(3) { animation-delay: .20s; }
        @keyframes d-up {
          from { opacity: 0; transform: translateY(40px); }
          to   { opacity: 1; transform: none; }
        }
        .d-hero-sub {
          font-size: 16px; color: var(--muted); line-height: 1.8;
          max-width: 480px; margin-bottom: 40px;
        }
        .d-hero-note { margin-top: 16px; opacity: .4; }

        /* GAP WIDGET */
        .d-gap-widget {
          background: var(--bg1);
          border: 1px solid var(--border2);
          border-radius: 18px; overflow: hidden;
          animation: d-up .75s .3s cubic-bezier(.16,1,.3,1) both;
        }
        .d-gap-header {
          display: flex; align-items: center; gap: 10px;
          padding: 14px 22px;
          background: rgba(255,255,255,0.025);
          border-bottom: 1px solid var(--border);
        }
        .d-gap-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #f85149; flex-shrink: 0;
          animation: d-pulse 1.5s ease-in-out infinite;
        }
        .d-gap-body {
          padding: 28px 24px 20px;
          display: flex; flex-direction: column; gap: 12px;
        }
        .d-gap-label { opacity: .5; }
        .d-gap-clock {
          font-family: var(--MONO);
          font-size: clamp(36px, 5vw, 60px);
          font-weight: 700; letter-spacing: -0.04em; line-height: 1;
          color: #f85149;
          font-variant-numeric: tabular-nums;
        }
        .d-gap-sub { opacity: .5; font-size: 10px; line-height: 1.6; max-width: 280px; }
        .d-gap-track {
          height: 3px; background: var(--border); margin: 0;
        }
        .d-gap-fill {
          height: 100%;
          background: linear-gradient(90deg, #f85149, rgba(248,81,73,0.3));
          transition: width 1s linear;
        }
        .d-gap-stats {
          display: grid; grid-template-columns: repeat(4, 1fr);
          background: var(--border); gap: 1px; border-top: 1px solid var(--border);
        }
        .d-gap-stat {
          background: var(--bg1); padding: 14px 16px;
          display: flex; flex-direction: column; gap: 3px;
          transition: background .2s;
        }
        .d-gap-stat:hover { background: var(--bg2); }
        .d-gap-stat-val {
          font-family: var(--H); font-size: 18px;
          font-weight: 900; letter-spacing: -0.04em; line-height: 1;
        }
        .d-gap-stat-label { opacity: .5; font-size: 8px; }

        /* MARQUEE */
        .d-mq-wrap {
          overflow: hidden; border-bottom: 1px solid var(--border);
          background: var(--bg1); padding: 14px 0;
        }
        .d-mq {
          display: flex; width: max-content;
          animation: d-mq 40s linear infinite;
        }
        .d-mq-wrap:hover .d-mq { animation-play-state: paused; }
        @keyframes d-mq { to { transform: translateX(-25%); } }
        .d-mq-item {
          display: inline-flex; align-items: center; gap: 16px;
          padding: 0 20px;
          font-family: var(--MONO); font-size: 10px;
          letter-spacing: .16em; text-transform: uppercase;
          color: rgba(255,255,255,0.25); white-space: nowrap;
          transition: color .2s;
        }
        .d-mq-item:hover { color: var(--gold2); }
        .d-mq-sep { color: var(--gold); opacity: .5; }

        /* METRICS */
        .d-metrics { border-bottom: 1px solid var(--border); }
        .d-metrics-grid {
          display: grid; grid-template-columns: repeat(6, 1fr);
          background: var(--border); gap: 1px;
        }
        .d-metric {
          background: var(--bg); padding: 48px 32px;
          display: flex; flex-direction: column; gap: 6px;
          transition: background .3s; cursor: default;
        }
        .d-metric:hover { background: var(--bg1); }
        .d-metric-val {
          font-family: var(--H); font-size: clamp(32px, 4vw, 52px);
          font-weight: 900; letter-spacing: -0.05em; line-height: 1;
        }
        .d-metric-label {
          font-family: var(--H); font-size: 14px;
          font-weight: 700; color: var(--fg); margin-top: 4px;
        }
        .d-metric-sub { opacity: .45; font-size: 10px; }

        /* ADVANTAGES */
        .d-adv-section { padding: 120px 0; border-bottom: 1px solid var(--border); background: var(--bg1); }
        .d-section-head { display: flex; align-items: center; gap: 24px; margin-bottom: 64px; }
        .d-rule { flex: 1; height: 1px; background: var(--border); }
        .d-adv-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .d-adv {
          padding: 44px 40px;
          display: flex; flex-direction: column; gap: 18px;
          opacity: 0;
          animation: d-adv-in .65s cubic-bezier(.16,1,.3,1) both;
          transition: border-color .3s, background .3s;
        }
        .d-adv:hover { border-color: rgba(196,150,58,0.3); background: rgba(196,150,58,0.03); }
        @keyframes d-adv-in {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: none; }
        }
        .d-adv-top { display: flex; justify-content: space-between; align-items: flex-start; }
        .d-kpi { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }
        .d-kpi-val {
          font-family: var(--H); font-size: clamp(28px, 3.5vw, 44px);
          font-weight: 900; letter-spacing: -0.045em; line-height: 1;
        }
        .d-kpi-label { opacity: .5; font-size: 9px; }
        .d-adv-title {
          font-family: var(--H); font-size: clamp(22px, 2.8vw, 34px);
          font-weight: 900; letter-spacing: -0.035em; line-height: 1.05;
        }
        .d-adv-body { font-size: 13px; color: var(--muted); line-height: 1.85; flex: 1; }

        /* CHART */
        .d-chart-section { padding: 120px 0; border-bottom: 1px solid var(--border); background: var(--bg); }
        .d-chart-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center; }
        .d-chart-h2 {
          font-family: var(--H);
          font-size: clamp(36px, 5vw, 68px);
          font-weight: 900; letter-spacing: -0.048em; line-height: 1.02;
          margin-bottom: 20px;
        }
        .d-chart-sub {
          font-size: 15px; color: var(--muted); line-height: 1.8;
          max-width: 440px; margin-bottom: 36px;
        }
        .d-chart-bars { display: flex; flex-direction: column; gap: 16px; }
        .d-bar-row { display: grid; grid-template-columns: 56px 1fr 150px; align-items: center; gap: 16px; }
        .d-bar-day { opacity: .6; font-size: 9px; white-space: nowrap; }
        .d-bar-track {
          height: 8px; background: var(--border);
          border-radius: 4px; overflow: hidden; position: relative;
        }
        .d-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--gold), var(--gold2));
          border-radius: 4px;
          transition: width .9s cubic-bezier(.16,1,.3,1);
          position: relative;
        }
        .d-bar-fill::after {
          content: '';
          position: absolute; right: 0; top: -2px; bottom: -2px; width: 3px;
          background: var(--gold3);
          box-shadow: 0 0 8px var(--gold2);
          border-radius: 2px;
        }
        .d-bar-pct { display: none; }
        .d-bar-label { font-size: 11px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .d-chart-foot { opacity: .4; font-size: 9px; margin-top: 24px; }

        /* CATEGORIES */
        .d-cats-section { border-bottom: 1px solid var(--border); background: var(--bg1); }
        .d-cats-grid {
          display: grid; grid-template-columns: repeat(3, 1fr);
          background: var(--border); gap: 1px;
        }
        .d-cat {
          background: var(--bg1); padding: 28px 32px;
          display: flex; align-items: center; gap: 18px;
          transition: background .25s; cursor: default;
        }
        .d-cat:hover { background: var(--bg2); }
        .d-cat:hover .d-cat-arrow { opacity: 1; transform: translateX(4px); }
        .d-cat-icon { font-size: 22px; color: var(--gold2); flex-shrink: 0; width: 32px; text-align: center; }
        .d-cat-info { flex: 1; display: flex; flex-direction: column; gap: 3px; }
        .d-cat-label { font-family: var(--H); font-size: 14px; font-weight: 700; letter-spacing: -.01em; }
        .d-cat-count { color: var(--gold2); opacity: .7; }
        .d-cat-arrow { color: var(--muted); font-size: 16px; opacity: .35; transition: opacity .2s, transform .2s; }

        /* CTA */
        .d-cta {
          position: relative; padding: 150px 0; overflow: hidden;
          border-bottom: 1px solid var(--border);
        }
        .d-cta-glow {
          position: absolute; top: -100px; left: 50%; transform: translateX(-50%);
          width: 1000px; height: 600px; border-radius: 50%;
          background: radial-gradient(ellipse, rgba(196,150,58,0.09) 0%, transparent 60%);
          pointer-events: none;
        }
        .d-cta-inner {
          position: relative; z-index: 1;
          display: flex; flex-direction: column; align-items: flex-start;
          max-width: 800px;
        }
        .d-cta-urgency {
          display: inline-flex; align-items: center; gap: 10px;
          background: rgba(248,81,73,0.08);
          border: 1px solid rgba(248,81,73,0.22);
          border-radius: 100px; padding: 7px 18px;
          margin-bottom: 36px;
        }
        .d-urgency-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #f85149; flex-shrink: 0;
          animation: d-pulse 1.5s ease-in-out infinite;
        }
        .d-cta-h2 {
          font-family: var(--H);
          font-size: clamp(52px, 9vw, 128px);
          font-weight: 900; letter-spacing: -0.055em; line-height: 0.87;
          margin-bottom: 28px;
        }
        .d-cta-sub {
          font-size: 16px; color: var(--muted); line-height: 1.8;
          max-width: 540px; margin-bottom: 44px;
        }

        /* RESPONSIVE */
        @media (max-width: 1200px) { .d-metrics-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 1100px) {
          .d-hero-layout  { grid-template-columns: 1fr 380px; gap: 56px; }
          .d-chart-layout { grid-template-columns: 1fr; gap: 64px; }
        }
        @media (max-width: 960px) {
          .d-hero-layout { grid-template-columns: 1fr; }
          .d-gap-widget  { max-width: 480px; }
          .d-adv-grid    { grid-template-columns: 1fr 1fr; }
          .d-cats-grid   { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 768px) {
          .d-metrics-grid { grid-template-columns: repeat(2, 1fr); }
          .d-adv-grid     { grid-template-columns: 1fr; }
          .d-cats-grid    { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .d-h1-line      { font-size: clamp(48px, 14vw, 96px); }
          .d-bar-row      { grid-template-columns: 50px 1fr; }
          .d-bar-label    { display: none; }
          .d-gap-stats    { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 480px) {
          .d-hero         { padding-top: calc(var(--nav-h) + 56px); }
          .d-adv-section  { padding: 80px 0; }
          .d-chart-section { padding: 80px 0; }
          .d-cta          { padding: 96px 0; }
        }
      `}</style>
    </>
  )
}

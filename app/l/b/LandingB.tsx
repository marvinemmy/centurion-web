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
    const t = setInterval(() => {
      f++
      const p = 1 - Math.pow(1 - f / n, 4)
      setV(Math.round(target * p))
      if (f >= n) { setV(target); clearInterval(t) }
    }, 16)
    return () => clearInterval(t)
  }, [active, target, duration])
  return v
}

function useMouse() {
  const [pos, setPos] = useState({ x: 50, y: 40 })
  useEffect(() => {
    const h = (e: MouseEvent) => setPos({
      x: (e.clientX / window.innerWidth) * 100,
      y: (e.clientY / window.innerHeight) * 100,
    })
    window.addEventListener('mousemove', h, { passive: true })
    return () => window.removeEventListener('mousemove', h)
  }, [])
  return pos
}

const MARQUEE = [
  'EXECUTE','DOWNLOAD','ACCELERATE','SCALE','OPERATE','WIN',
  'COMPOUND','BUILD','DOMINATE','GROW','EXECUTE','DOWNLOAD',
  'ACCELERATE','SCALE','OPERATE','WIN','COMPOUND','BUILD',
]

const STEPS = [
  { n: '01', title: 'Download.', body: 'One tap. Android APK — direct install, no Play Store friction. Live in under 60 seconds.' },
  { n: '02', title: 'Access everything.', body: '1,400+ courses, exclusive podcasts, AI advisor, P2P network. Zero paywalls once you are in.' },
  { n: '03', title: 'Execute daily.', body: 'Apply the frameworks. Run the courses. Your AI advisor optimises the path and handles the noise.' },
  { n: '04', title: 'Scale.', body: 'The system compounds. Results accelerate over time. Every day of execution extends your lead.' },
]

const TIMELINE = [
  { day: 'Day 1',  pct: 12,  event: 'Download + access everything instantly.' },
  { day: 'Day 7',  pct: 30,  event: 'First framework installed and running.' },
  { day: 'Day 30', pct: 62,  event: 'Consistent execution. Output increasing.' },
  { day: 'Day 90', pct: 100, event: '3.4× average output increase. Gap widened.' },
]

const VALUES = [
  { n: '01', title: 'Zero friction.', body: 'No setup. No onboarding calls. You download the app, log in, and the entire system is live. All ready on arrival.' },
  { n: '02', title: 'Instant access.', body: 'Everything loads offline. Progress syncs across devices. Whether on a plane or a train, the system keeps moving.' },
  { n: '03', title: 'Real results.', body: 'Courses, podcasts, AI advisor — all in one download. Apply the frameworks, track progress, build compounding results.' },
]

function MetricBlock({ val, suffix, label, sub, active }: {
  val: number; suffix: string; label: string; sub: string; active: boolean
}) {
  const c = useCountUp(val, 1600, active)
  return (
    <div className="lb2-metric">
      <div className="lb2-metric-val">
        <span className="grad-text">{c.toLocaleString()}{suffix}</span>
      </div>
      <div className="lb2-metric-label cat-num">{label}</div>
      <div className="lb2-metric-sub">{sub}</div>
    </div>
  )
}

export default function LandingB() {
  const mouse = useMouse()
  const [metricsRef, metricsInView] = useInView(0.2)
  const [stepsRef, stepsInView] = useInView(0.1)
  const [tlRef, tlInView] = useInView(0.2)
  const [visibleSteps, setVisibleSteps] = useState<number[]>([])

  useEffect(() => {
    if (!stepsInView) return
    STEPS.forEach((_, i) => setTimeout(() => setVisibleSteps(p => [...p, i]), i * 160))
  }, [stepsInView])

  return (
    <>
      {/* HERO */}
      <section className="lb2-hero">
        <div className="lb2-glow" style={{ left: `${mouse.x}%`, top: `${mouse.y}%` }} />
        <div className="lb2-grid" aria-hidden />
        <div className="lb2-scan" aria-hidden />
        <div className="lb2-hero-inner container">
          <div className="lb2-eyebrow">
            <span className="lb2-live-dot" />
            <span className="cat-num" style={{ color: 'var(--gold2)' }}>MARCUS VANCE — EXECUTION SYSTEM</span>
          </div>
          <h1 className="lb2-h1">
            <span className="lb2-l1">STOP</span>
            <span className="lb2-l2">PREPARING.</span>
            <span className="lb2-l3 grad-text">START EXECUTING.</span>
          </h1>
          <p className="lb2-sub">
            Your courses, your AI, your tools — all in one place.
            Download and run. No excuses. No friction. No waiting.
          </p>
          <div className="lb2-cta-row">
            <DownloadButtons size="lg" />
          </div>
          <p className="lb2-note cat-num">
            Free download · Android APK · Offline-ready · No credit card required
          </p>
        </div>
        <span className="lb2-corner lb2-c-tl" />
        <span className="lb2-corner lb2-c-tr" />
        <span className="lb2-corner lb2-c-bl" />
        <span className="lb2-corner lb2-c-br" />
      </section>

      {/* MARQUEE */}
      <div className="lb2-marquee-wrap">
        <div className="lb2-marquee">
          {MARQUEE.map((w, i) => (
            <span key={i} className="lb2-mq-item">
              <span className="lb2-mq-dot" />{w}
            </span>
          ))}
        </div>
      </div>

      {/* METRICS */}
      <section className="lb2-metrics" ref={metricsRef}>
        <MetricBlock val={1400} suffix="+" label="Courses" sub="available instantly" active={metricsInView} />
        <MetricBlock val={60} suffix="s" label="To first lesson" sub="from download" active={metricsInView} />
        <MetricBlock val={90} suffix="" label="Days to results" sub="avg operator" active={metricsInView} />
        <MetricBlock val={340} suffix="%" label="Output increase" sub="90-day avg" active={metricsInView} />
      </section>

      {/* STEPS */}
      <section className="lb2-steps-wrap">
        <div className="container">
          <div className="lb2-sh">
            <span className="cat-num">EXECUTION FRAMEWORK — 4 STEPS</span>
            <div className="lb2-rule" />
          </div>
          <div className="lb2-steps-grid" ref={stepsRef as React.RefObject<HTMLDivElement>}>
            <div className="lb2-steps-left">
              <h2 className="lb2-steps-h2">
                The gap between<br />knowing and doing<br />
                <span className="grad-text">ends here.</span>
              </h2>
              <p className="lb2-steps-desc">Four steps. No complexity. The system handles the rest.</p>
            </div>
            <div className="lb2-steps-right">
              {STEPS.map((s, i) => (
                <div key={i} className={`lb2-step ${visibleSteps.includes(i) ? 'lb2-step--on' : ''}`}>
                  <div className="lb2-step-indicator">
                    <div className="lb2-step-num cat-num">{s.n}</div>
                    {i < STEPS.length - 1 && <div className="lb2-step-line" />}
                  </div>
                  <div className="lb2-step-content">
                    <h3 className="lb2-step-title">{s.title}</h3>
                    <p className="lb2-step-desc">{s.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TIMELINE */}
      <section className="lb2-tl-wrap" ref={tlRef as React.RefObject<HTMLDivElement>}>
        <div className="container">
          <div className="lb2-sh">
            <span className="cat-num">RESULTS TIMELINE — AVERAGE OPERATOR</span>
            <div className="lb2-rule" />
          </div>
          <div className="lb2-tl-grid">
            {TIMELINE.map((t, i) => (
              <div key={i} className="lb2-tl-card glass-card">
                <div className="lb2-tl-head">
                  <span className="lb2-tl-day cat-num">{t.day}</span>
                  <span className="grad-text lb2-tl-pct">{t.pct}%</span>
                </div>
                <div className="lb2-tl-track">
                  <div className="lb2-tl-fill" style={{ width: tlInView ? `${t.pct}%` : '0%', transitionDelay: `${i * 0.15}s` }} />
                </div>
                <p className="lb2-tl-event">{t.event}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VALUE BLOCKS */}
      <section className="lb2-vals">
        {VALUES.map((v, i) => (
          <div key={i} className="lb2-val">
            <div className="lb2-val-bar" />
            <span className="cat-num lb2-val-n">{v.n}</span>
            <h3 className="lb2-val-title">{v.title}</h3>
            <p className="lb2-val-body">{v.body}</p>
          </div>
        ))}
      </section>

      {/* FINAL CTA */}
      <section className="lb2-cta-final">
        <div className="lb2-cta-bg" aria-hidden>
          {[0,1,2,3,4,5].map(i => <div key={i} className="lb2-orb" style={{ '--i': i } as React.CSSProperties} />)}
        </div>
        <div className="container lb2-cta-inner">
          <span className="cat-num" style={{ color: 'var(--gold2)' }}>DOWNLOAD NOW — FREE · ANDROID APK</span>
          <h2 className="lb2-cta-h2">
            Move faster.<br />
            <span className="grad-text">Execute faster.</span>
          </h2>
          <p className="lb2-cta-sub">
            The operators who win don't think longer. They move faster.
            Your system is ready. The only step left is the download.
          </p>
          <DownloadButtons size="lg" />
          <p className="cat-num" style={{ marginTop: 20, opacity: 0.35 }}>
            Android APK · No credit card required · Offline-capable
          </p>
        </div>
      </section>

      <style>{`
        .lb2-hero {
          position: relative; min-height: 100vh;
          display: flex; align-items: center;
          border-bottom: 1px solid var(--border);
          overflow: hidden; background: var(--bg);
        }
        .lb2-glow {
          position: absolute; width: 700px; height: 700px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(196,150,58,0.12) 0%, transparent 65%);
          transform: translate(-50%,-50%);
          pointer-events: none;
          transition: left .1s ease-out, top .1s ease-out;
          z-index: 0;
        }
        .lb2-grid {
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.022) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.022) 1px, transparent 1px);
          background-size: 64px 64px;
          mask-image: radial-gradient(ellipse 75% 75% at 50% 50%, black 20%, transparent 100%);
          z-index: 0;
        }
        .lb2-scan {
          position: absolute; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, transparent, rgba(196,150,58,.3), transparent);
          animation: lb2-scan 6s linear infinite; z-index: 1;
        }
        @keyframes lb2-scan { from { top: -2px; } to { top: 100%; } }
        .lb2-hero-inner {
          position: relative; z-index: 2;
          display: flex; flex-direction: column; align-items: flex-start;
          padding-top: calc(var(--nav-h) + 80px); padding-bottom: 100px;
        }
        .lb2-eyebrow {
          display: inline-flex; align-items: center; gap: 10px;
          border: 1px solid rgba(196,150,58,0.2);
          background: rgba(196,150,58,0.05);
          border-radius: 100px; padding: 6px 16px; margin-bottom: 52px;
        }
        .lb2-live-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: var(--gold2); flex-shrink: 0;
          animation: lb2-pulse 2s ease-in-out infinite;
        }
        @keyframes lb2-pulse {
          0%,100% { opacity:1; box-shadow: 0 0 0 0 rgba(196,150,58,.4); }
          50% { opacity:.5; box-shadow: 0 0 0 6px rgba(196,150,58,0); }
        }
        .lb2-h1 {
          font-family: var(--H); font-weight: 900;
          letter-spacing: -0.055em; line-height: 0.84;
          margin-bottom: 44px; display: flex; flex-direction: column;
        }
        .lb2-l1 {
          font-size: clamp(72px, 14vw, 200px);
          color: rgba(242,242,242,0.15);
          animation: lb2-rise .7s cubic-bezier(.16,1,.3,1) both;
        }
        .lb2-l2 {
          font-size: clamp(72px, 14vw, 200px);
          animation: lb2-rise .7s .1s cubic-bezier(.16,1,.3,1) both;
        }
        .lb2-l3 {
          font-size: clamp(52px, 10vw, 148px);
          animation: lb2-rise .7s .2s cubic-bezier(.16,1,.3,1) both;
        }
        @keyframes lb2-rise {
          from { opacity:0; transform: translateY(40px); }
          to   { opacity:1; transform: none; }
        }
        .lb2-sub {
          font-size: clamp(15px,1.8vw,20px); color: var(--muted);
          line-height: 1.8; max-width: 520px; margin-bottom: 44px;
          animation: lb2-rise .7s .35s cubic-bezier(.16,1,.3,1) both;
        }
        .lb2-cta-row { animation: lb2-rise .7s .45s cubic-bezier(.16,1,.3,1) both; margin-bottom: 24px; }
        .lb2-note { opacity: .38; animation: lb2-rise .7s .55s cubic-bezier(.16,1,.3,1) both; }
        .lb2-corner {
          position: absolute; width: 18px; height: 18px; z-index: 2; opacity: .3;
        }
        .lb2-c-tl { top: calc(var(--nav-h)+20px); left: 20px; border-top: 1px solid var(--gold2); border-left: 1px solid var(--gold2); }
        .lb2-c-tr { top: calc(var(--nav-h)+20px); right: 20px; border-top: 1px solid var(--gold2); border-right: 1px solid var(--gold2); }
        .lb2-c-bl { bottom: 20px; left: 20px; border-bottom: 1px solid var(--gold2); border-left: 1px solid var(--gold2); }
        .lb2-c-br { bottom: 20px; right: 20px; border-bottom: 1px solid var(--gold2); border-right: 1px solid var(--gold2); }

        .lb2-marquee-wrap {
          overflow: hidden; border-bottom: 1px solid var(--border);
          background: var(--bg1); padding: 14px 0;
        }
        .lb2-marquee {
          display: flex; white-space: nowrap;
          animation: lb2-mq 28s linear infinite; will-change: transform;
        }
        @keyframes lb2-mq { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .lb2-mq-item {
          display: inline-flex; align-items: center; gap: 16px;
          padding: 0 28px;
          font-family: var(--H); font-size: 10px; font-weight: 800;
          letter-spacing: .22em; color: var(--muted); text-transform: uppercase;
        }
        .lb2-mq-dot { width: 4px; height: 4px; border-radius: 50%; background: var(--gold2); opacity: .45; flex-shrink: 0; }

        .lb2-metrics {
          display: grid; grid-template-columns: repeat(4,1fr);
          border-bottom: 1px solid var(--border); background: var(--bg);
        }
        .lb2-metric {
          padding: 52px var(--page-px); border-right: 1px solid var(--border);
          display: flex; flex-direction: column; gap: 8px;
          position: relative; overflow: hidden; transition: background .3s;
        }
        .lb2-metric:last-child { border-right: none; }
        .lb2-metric:hover { background: var(--bg1); }
        .lb2-metric::before {
          content: ''; position: absolute; bottom: 0; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, var(--gold), transparent);
          transform: scaleX(0); transform-origin: left;
          transition: transform .4s cubic-bezier(.16,1,.3,1);
        }
        .lb2-metric:hover::before { transform: scaleX(1); }
        .lb2-metric-val {
          font-family: var(--H); font-size: clamp(40px,5.5vw,72px);
          font-weight: 900; letter-spacing: -0.05em; line-height: 1;
        }
        .lb2-metric-label { color: var(--fg2); }
        .lb2-metric-sub { font-size: 11px; color: var(--border2); margin-top: 2px; }

        .lb2-steps-wrap { padding: 120px 0; border-bottom: 1px solid var(--border); background: var(--bg1); }
        .lb2-sh { display: flex; align-items: center; gap: 24px; margin-bottom: 72px; }
        .lb2-rule { flex: 1; height: 1px; background: var(--border); }
        .lb2-steps-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 100px; align-items: start; }
        .lb2-steps-h2 {
          font-family: var(--H); font-size: clamp(36px,4.5vw,64px);
          font-weight: 900; letter-spacing: -0.045em; line-height: 1.05;
          margin-bottom: 20px; position: sticky; top: calc(var(--nav-h)+40px);
        }
        .lb2-steps-desc { font-size: 14px; color: var(--muted); line-height: 1.8; }
        .lb2-steps-right { display: flex; flex-direction: column; }
        .lb2-step {
          display: grid; grid-template-columns: 48px 1fr; gap: 28px;
          opacity: 0; transform: translateX(20px);
          transition: opacity .5s cubic-bezier(.16,1,.3,1), transform .5s cubic-bezier(.16,1,.3,1);
        }
        .lb2-step--on { opacity: 1; transform: none; }
        .lb2-step-indicator { display: flex; flex-direction: column; align-items: center; padding-top: 4px; }
        .lb2-step-num {
          width: 36px; height: 36px; border-radius: 50%;
          background: rgba(196,150,58,0.08); border: 1px solid rgba(196,150,58,0.25);
          display: flex; align-items: center; justify-content: center;
          color: var(--gold2); font-size: 9px; flex-shrink: 0;
        }
        .lb2-step-line { flex: 1; width: 1px; background: var(--border); margin: 8px 0; min-height: 40px; }
        .lb2-step-content { padding: 0 0 48px; display: flex; flex-direction: column; gap: 10px; }
        .lb2-step:last-child .lb2-step-content { padding-bottom: 0; }
        .lb2-step-title {
          font-family: var(--H); font-size: clamp(22px,2.5vw,32px);
          font-weight: 900; letter-spacing: -0.03em; line-height: 1.1;
        }
        .lb2-step-desc { font-size: 14px; color: var(--muted); line-height: 1.8; }

        .lb2-tl-wrap { padding: 100px 0; border-bottom: 1px solid var(--border); background: var(--bg); }
        .lb2-tl-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; }
        .lb2-tl-card { padding: 32px 28px; display: flex; flex-direction: column; gap: 18px; transition: border-color .3s, background .3s; }
        .lb2-tl-card:hover { border-color: rgba(196,150,58,0.3); background: rgba(196,150,58,0.03); }
        .lb2-tl-head { display: flex; justify-content: space-between; align-items: center; }
        .lb2-tl-day { color: var(--gold2); }
        .lb2-tl-pct { font-family: var(--H); font-size: 22px; font-weight: 900; letter-spacing: -0.04em; }
        .lb2-tl-track { height: 3px; background: var(--border); border-radius: 2px; overflow: hidden; }
        .lb2-tl-fill {
          height: 100%; background: linear-gradient(90deg, var(--gold), var(--gold2));
          border-radius: 2px; transition: width 1.2s cubic-bezier(.16,1,.3,1);
        }
        .lb2-tl-event { font-size: 13px; color: var(--fg2); line-height: 1.6; }

        .lb2-vals {
          display: grid; grid-template-columns: repeat(3,1fr);
          border-bottom: 1px solid var(--border); background: var(--bg1);
        }
        .lb2-val {
          padding: 64px 48px; border-right: 1px solid var(--border);
          display: flex; flex-direction: column; gap: 18px;
          position: relative; overflow: hidden;
        }
        .lb2-val:last-child { border-right: none; }
        .lb2-val-bar {
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, var(--gold), var(--gold3), transparent);
          transform: scaleX(0); transform-origin: left;
          transition: transform .5s cubic-bezier(.16,1,.3,1);
        }
        .lb2-val:hover .lb2-val-bar { transform: scaleX(1); }
        .lb2-val-n { opacity: .4; }
        .lb2-val-title {
          font-family: var(--H); font-size: clamp(28px,3vw,44px);
          font-weight: 900; letter-spacing: -0.04em; line-height: 1.05;
        }
        .lb2-val-body { font-size: 14px; color: var(--muted); line-height: 1.85; }

        .lb2-cta-final {
          padding: 140px 0; border-bottom: 1px solid var(--border);
          position: relative; overflow: hidden; background: var(--bg);
        }
        .lb2-cta-bg { position: absolute; inset: 0; pointer-events: none; }
        .lb2-orb {
          position: absolute; width: 400px; height: 400px; border-radius: 50%;
          background: radial-gradient(circle, rgba(196,150,58,0.055) 0%, transparent 70%);
          left: calc(var(--i, 0) * 20%);
          top: calc(var(--i, 0) * 18% - 10%);
          animation: lb2-orb 10s ease-in-out infinite alternate;
          animation-delay: calc(var(--i, 0) * 1.6s);
        }
        @keyframes lb2-orb { from { transform: translate(0,0) scale(1); } to { transform: translate(24px,-18px) scale(1.08); } }
        .lb2-cta-inner {
          position: relative; z-index: 1;
          display: flex; flex-direction: column; align-items: center;
          text-align: center; gap: 0;
        }
        .lb2-cta-h2 {
          font-family: var(--H); font-size: clamp(56px,9vw,130px);
          font-weight: 900; letter-spacing: -0.055em; line-height: 0.88;
          margin: 20px 0 28px;
        }
        .lb2-cta-sub {
          font-size: 16px; color: var(--muted); line-height: 1.85;
          max-width: 480px; margin-bottom: 44px;
        }

        @media (max-width: 1100px) {
          .lb2-steps-grid { grid-template-columns: 1fr; gap: 56px; }
          .lb2-steps-h2 { position: static; }
        }
        @media (max-width: 960px) {
          .lb2-metrics { grid-template-columns: repeat(2,1fr); }
          .lb2-metric:nth-child(2) { border-right: none; }
          .lb2-metric:nth-child(n+3) { border-top: 1px solid var(--border); }
          .lb2-tl-grid { grid-template-columns: repeat(2,1fr); }
          .lb2-vals { grid-template-columns: 1fr; }
          .lb2-val { border-right: none; border-bottom: 1px solid var(--border); }
          .lb2-val:last-child { border-bottom: none; }
        }
        @media (max-width: 768px) {
          .lb2-tl-grid { grid-template-columns: 1fr; }
          .lb2-hero-inner { padding-top: calc(var(--nav-h)+56px); padding-bottom: 72px; }
        }
        @media (max-width: 640px) {
          .lb2-metrics { grid-template-columns: 1fr 1fr; }
          .lb2-val { padding: 44px 28px; }
          .lb2-step { grid-template-columns: 40px 1fr; gap: 18px; }
        }
      `}</style>
    </>
  )
}

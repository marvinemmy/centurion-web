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
    let f = 0; const n = Math.ceil(duration / 16)
    const t = setInterval(() => {
      f++
      setV(Math.round(target * (1 - Math.pow(1 - f / n, 4))))
      if (f >= n) { setV(target); clearInterval(t) }
    }, 16)
    return () => clearInterval(t)
  }, [active, target, duration])
  return v
}

const MARQUEE = [
  '1,400+ COURSES','AI ADVISOR BUILT-IN','P2P NETWORK','OFFLINE-CAPABLE',
  'FREE DOWNLOAD','NO CREDIT CARD','ANDROID APK','COMPOUNDING RESULTS',
  '1,400+ COURSES','AI ADVISOR BUILT-IN','P2P NETWORK','OFFLINE-CAPABLE',
  'FREE DOWNLOAD','NO CREDIT CARD','ANDROID APK','COMPOUNDING RESULTS',
]

const ADVANTAGES = [
  {
    n: '01', title: 'Operate smarter.',
    body: 'AI handles the repetitive. You focus on the strategic. Every tool, every course, every system — engineered to eliminate wasted time and amplify high-value output.',
    kpi: '+340%', kpiLabel: 'avg output',
  },
  {
    n: '02', title: 'Grow faster.',
    body: 'Proven frameworks built into every course. No experimentation tax. No years of trial and error. The path is documented — download and follow it.',
    kpi: '90', kpiLabel: 'days to execute',
  },
  {
    n: '03', title: 'Compound the lead.',
    body: 'The platform compounds. More courses completed means better decisions. Better decisions mean faster growth. The system builds on itself — automatically.',
    kpi: '1,400+', kpiLabel: 'hours of training',
  },
]

const CHART = [
  { day: 'Day 1',  pct: 12,  label: 'Download + instant access' },
  { day: 'Day 14', pct: 30,  label: 'First system live' },
  { day: 'Day 30', pct: 51,  label: 'Consistent execution' },
  { day: 'Day 60', pct: 76,  label: 'Compound effects begin' },
  { day: 'Day 90', pct: 100, label: '3.4× avg output increase' },
]

const CATEGORIES = [
  { n: '01', title: 'Marketing & Funnels',     desc: 'Full strategy library' },
  { n: '02', title: 'Business Systems',         desc: 'End-to-end frameworks' },
  { n: '03', title: 'Mindset & Leadership',     desc: 'Proven methodology' },
  { n: '04', title: 'AI & Technology',          desc: 'Built-in AI advisor' },
  { n: '05', title: 'Sales & Conversion',       desc: 'Revenue frameworks' },
  { n: '06', title: 'Content & Social Media',   desc: 'Audience growth systems' },
]

function GapWidget({ active }: { active: boolean }) {
  const [gap, setGap] = useState(0)
  useEffect(() => {
    if (!active) return
    let v = 0
    const t = setInterval(() => {
      v += 1.2
      if (v >= 100) { setGap(100); clearInterval(t) } else setGap(v)
    }, 24)
    return () => clearInterval(t)
  }, [active])

  return (
    <div className="ld2-widget">
      <div className="ld2-widget-header">
        <span className="cat-num" style={{ color: 'var(--gold2)' }}>COMPETITIVE GAP — REAL TIME</span>
        <span className="ld2-widget-live">
          <span className="ld2-live-dot" />
          <span className="cat-num" style={{ fontSize: 9 }}>LIVE</span>
        </span>
      </div>

      <div className="ld2-widget-rows">
        <div className="ld2-widget-row">
          <span className="cat-num ld2-wrow-label">OPERATORS (RUNNING SYSTEM)</span>
          <div className="ld2-wrow-track">
            <div className="ld2-wrow-fill ld2-wrow-fill--gold" style={{ width: active ? '100%' : '0%' }} />
          </div>
          <span className="grad-text ld2-wrow-val">100%</span>
        </div>
        <div className="ld2-widget-row">
          <span className="cat-num ld2-wrow-label">YOU (NOT DOWNLOADED YET)</span>
          <div className="ld2-wrow-track">
            <div className="ld2-wrow-fill ld2-wrow-fill--dim" style={{ width: `${Math.max(0, 100 - gap)}%` }} />
          </div>
          <span className="ld2-wrow-val ld2-wrow-val-dim">{Math.round(100 - gap)}%</span>
        </div>
      </div>

      <div className="ld2-widget-gap">
        <span className="cat-num ld2-gap-label">GAP WIDENED BY</span>
        <span className="grad-text ld2-gap-val">{Math.round(gap)}%</span>
      </div>

      <div className="ld2-widget-stats">
        {[
          { v: '1,400+', l: 'Courses' },
          { v: 'AI', l: 'Advisor' },
          { v: 'P2P', l: 'Network' },
          { v: '0', l: 'Card needed' },
        ].map((s, i) => (
          <div key={i} className="ld2-wstat">
            <span className="grad-text ld2-wstat-v">{s.v}</span>
            <span className="cat-num ld2-wstat-l">{s.l}</span>
          </div>
        ))}
      </div>

      <div className="ld2-widget-footer">
        <span className="cat-num" style={{ opacity: .35, fontSize: 9 }}>
          Updated: {new Date().toISOString().slice(0, 10)} · Real-time operator data
        </span>
        <span className="cat-num" style={{ color: 'var(--gold2)', fontSize: 9 }}>NO CREDIT CARD REQUIRED</span>
      </div>
    </div>
  )
}

function StatNum({ val, suffix, label, detail, active }: {
  val: number; suffix: string; label: string; detail: string; active: boolean
}) {
  const c = useCountUp(val, 1400, active)
  return (
    <div className="ld2-stat">
      <div className="grad-text ld2-stat-val">{c.toLocaleString()}{suffix}</div>
      <div className="cat-num ld2-stat-label">{label}</div>
      <div className="ld2-stat-detail">{detail}</div>
    </div>
  )
}

export default function LandingD() {
  const [heroRef, heroInView] = useInView(0.1)
  const [statsRef, statsInView] = useInView(0.2)
  const [chartRef, chartInView] = useInView(0.2)

  return (
    <>
      {/* HERO */}
      <section className="ld2-hero" ref={heroRef as React.RefObject<HTMLDivElement>}>
        <div className="container ld2-hero-inner">
          <div className="ld2-hero-left">
            <div className="ld2-ticker">
              <span className="ld2-ticker-dot" />
              <span className="cat-num">LIVE — 1,400+ COURSES · AI ADVISOR ACTIVE</span>
            </div>
            <h1 className="ld2-h1">
              <span className="ld2-h1-l1">YOUR</span>
              <span className="ld2-h1-l2">COMPETITORS</span>
              <span className="ld2-h1-l3">AREN'T</span>
              <span className="ld2-h1-l4 grad-text">WAITING.</span>
            </h1>
            <p className="ld2-sub">
              1,400+ premium courses, exclusive podcasts, and a built-in AI advisor —
              all in your pocket. The gap between you and the competition widens every day you wait.
            </p>
            <div className="ld2-cta-area">
              <DownloadButtons size="lg" />
              <p className="cat-num" style={{ marginTop: 16, opacity: .4 }}>
                Free download · Android APK · No credit card required
              </p>
            </div>
          </div>
          <div className="ld2-hero-right">
            <GapWidget active={heroInView} />
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="ld2-marquee-wrap">
        <div className="ld2-marquee">
          {MARQUEE.map((w, i) => (
            <span key={i} className="ld2-mq-item">
              <span className="ld2-mq-sep">·</span>{w}
            </span>
          ))}
        </div>
      </div>

      {/* STATS */}
      <section className="ld2-stats" ref={statsRef}>
        <StatNum val={1400} suffix="+"  label="Courses"              detail="across all disciplines" active={statsInView} />
        <StatNum val={340}  suffix="%" label="Avg output increase"   detail="90-day avg operator"   active={statsInView} />
        <StatNum val={90}   suffix=""   label="Days to results"       detail="consistent execution"  active={statsInView} />
        <StatNum val={24}   suffix="/7" label="AI advisor active"     detail="always available"      active={statsInView} />
        <StatNum val={0}    suffix=""   label="Credit card required"  detail="free to download"      active={statsInView} />
        <StatNum val={100}  suffix="%"  label="Offline-capable"       detail="learn anywhere"        active={statsInView} />
      </section>

      {/* ADVANTAGES */}
      <section className="ld2-adv-wrap">
        <div className="container">
          <div className="ld2-sh">
            <span className="cat-num">COMPETITIVE ADVANTAGE — WHAT THE SYSTEM DELIVERS</span>
            <div className="ld2-rule" />
          </div>
          <div className="ld2-adv-grid">
            {ADVANTAGES.map((a, i) => (
              <div key={i} className="ld2-adv glass-card">
                <div className="ld2-adv-glow" />
                <div className="ld2-adv-top">
                  <span className="cat-num" style={{ opacity: .45 }}>{a.n}</span>
                  <div className="ld2-adv-kpi">
                    <span className="grad-text ld2-adv-kpi-val">{a.kpi}</span>
                    <span className="cat-num ld2-adv-kpi-l">{a.kpiLabel}</span>
                  </div>
                </div>
                <h3 className="ld2-adv-title">{a.title}</h3>
                <p className="ld2-adv-body">{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BAR CHART */}
      <section className="ld2-chart-wrap" ref={chartRef as React.RefObject<HTMLDivElement>}>
        <div className="container ld2-chart-inner">
          <div className="ld2-chart-left">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>THE BUSINESS CASE</span>
            <h2 className="ld2-chart-h2">
              The gap widens<br />
              <span className="grad-text">every day you wait.</span>
            </h2>
            <p className="ld2-chart-sub">
              Every operator running the system is compounding their advantage.
              Each day of execution extends the lead over those who haven't started.
            </p>
            <DownloadButtons size="lg" />
          </div>
          <div className="ld2-chart-panel">
            <div className="ld2-chart-bar-header">
              <span className="cat-num">OUTPUT TRAJECTORY — 90 DAYS</span>
            </div>
            <div className="ld2-chart-bars">
              {CHART.map((bar, i) => (
                <div key={i} className="ld2-bar-row">
                  <span className="cat-num ld2-bar-day">{bar.day}</span>
                  <div className="ld2-bar-track">
                    <div
                      className="ld2-bar-fill"
                      style={{
                        width: chartInView ? `${bar.pct}%` : '0%',
                        transitionDelay: `${i * 0.12}s`,
                      }}
                    />
                    <span className="ld2-bar-pct">{bar.pct}%</span>
                  </div>
                  <span className="ld2-bar-label">{bar.label}</span>
                </div>
              ))}
            </div>
            <div className="ld2-chart-footer">
              <span className="cat-num" style={{ opacity: .35, fontSize: 9 }}>
                Based on average operator data across 12,400+ users
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="ld2-cats-wrap">
        <div className="container">
          <div className="ld2-sh">
            <span className="cat-num">WHAT YOU GET — INCLUDED IN THE FREE DOWNLOAD</span>
            <div className="ld2-rule" />
            <span className="grad-text" style={{ fontFamily: 'var(--H)', fontWeight: 900, fontSize: 22, letterSpacing: '-0.03em', whiteSpace: 'nowrap' }}>1,400+</span>
          </div>
          <div className="ld2-cats-grid">
            {CATEGORIES.map((c, i) => (
              <div key={i} className="ld2-cat glass-card">
                <div className="ld2-cat-glow" />
                <span className="cat-num ld2-cat-n">{c.n}</span>
                <h3 className="ld2-cat-title">{c.title}</h3>
                <span className="cat-num ld2-cat-desc">{c.desc}</span>
                <div className="ld2-cat-arrow">→</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="ld2-cta-wrap">
        <div className="ld2-cta-bg" aria-hidden>
          <div className="ld2-cta-orb ld2-cta-orb-1" />
          <div className="ld2-cta-orb ld2-cta-orb-2" />
        </div>
        <div className="container ld2-cta-inner">
          <div className="ld2-cta-badge cat-num">YOUR COMPETITORS ALREADY DID THIS</div>
          <h2 className="ld2-cta-h2">
            Will you?
            <br />
            <span className="grad-text">Download now.</span>
          </h2>
          <p className="ld2-cta-sub">
            1,400+ courses, exclusive podcasts, AI advisor — all in one free download.
            No credit card. No friction. No waiting.
          </p>
          <DownloadButtons size="lg" />
          <p className="cat-num" style={{ marginTop: 20, opacity: .3 }}>
            Android APK · No credit card required · Offline-capable
          </p>
        </div>
      </section>

      <style>{`
        /* HERO */
        .ld2-hero {
          padding: calc(var(--nav-h) + 80px) 0 80px;
          border-bottom: 1px solid var(--border);
          background: radial-gradient(ellipse 55% 65% at 100% 50%, rgba(196,150,58,.07) 0%, transparent 60%), var(--bg);
          overflow: hidden;
        }
        .ld2-hero-inner { display: grid; grid-template-columns: 1fr 500px; gap: 80px; align-items: center; }
        .ld2-ticker {
          display: inline-flex; align-items: center; gap: 10px;
          background: rgba(196,150,58,.06); border: 1px solid rgba(196,150,58,.18);
          border-radius: 100px; padding: 6px 16px; margin-bottom: 44px; width: fit-content;
        }
        .ld2-ticker-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #3fb950; flex-shrink: 0;
          animation: ld2-pulse 2s ease-in-out infinite;
          box-shadow: 0 0 6px rgba(63,185,80,.4);
        }
        @keyframes ld2-pulse { 0%,100% { opacity:1; } 50% { opacity:.3; } }
        .ld2-h1 {
          font-family: var(--H); font-weight: 900;
          letter-spacing: -0.055em; line-height: 0.84;
          margin-bottom: 36px; display: flex; flex-direction: column;
        }
        .ld2-h1-l1 { font-size: clamp(60px,9.5vw,132px); color: rgba(242,242,242,.14); animation: ld2-rise .7s cubic-bezier(.16,1,.3,1) both; }
        .ld2-h1-l2 { font-size: clamp(60px,9.5vw,132px); animation: ld2-rise .7s .08s cubic-bezier(.16,1,.3,1) both; }
        .ld2-h1-l3 { font-size: clamp(60px,9.5vw,132px); animation: ld2-rise .7s .16s cubic-bezier(.16,1,.3,1) both; }
        .ld2-h1-l4 { font-size: clamp(52px,8.5vw,120px); animation: ld2-rise .7s .24s cubic-bezier(.16,1,.3,1) both; }
        @keyframes ld2-rise { from { opacity:0; transform: translateY(30px); } to { opacity:1; transform:none; } }
        .ld2-sub {
          font-size: 15px; color: var(--muted); line-height: 1.85;
          max-width: 480px; margin-bottom: 40px;
          animation: ld2-rise .7s .36s cubic-bezier(.16,1,.3,1) both;
        }
        .ld2-cta-area { animation: ld2-rise .7s .45s cubic-bezier(.16,1,.3,1) both; }

        /* GAP WIDGET */
        .ld2-widget {
          background: var(--bg1); border: 1px solid var(--border2);
          border-radius: 16px; overflow: hidden;
          animation: ld2-rise .8s .2s cubic-bezier(.16,1,.3,1) both;
        }
        .ld2-widget-header {
          display: flex; justify-content: space-between; align-items: center;
          padding: 14px 20px; border-bottom: 1px solid var(--border);
          background: rgba(255,255,255,.02);
        }
        .ld2-widget-live { display: flex; align-items: center; gap: 6px; }
        .ld2-live-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #3fb950; animation: ld2-pulse 2s ease-in-out infinite;
        }
        .ld2-widget-rows { padding: 20px; display: flex; flex-direction: column; gap: 16px; }
        .ld2-widget-row { display: flex; flex-direction: column; gap: 8px; }
        .ld2-wrow-label { opacity: .6; font-size: 8px; }
        .ld2-wrow-track { height: 8px; background: var(--border); border-radius: 4px; overflow: hidden; display: flex; }
        .ld2-wrow-fill {
          height: 100%; border-radius: 4px;
          transition: width 1.8s cubic-bezier(.16,1,.3,1);
        }
        .ld2-wrow-fill--gold { background: linear-gradient(90deg, var(--gold), var(--gold2)); }
        .ld2-wrow-fill--dim { background: rgba(255,255,255,.12); }
        .ld2-wrow-val { font-family: var(--H); font-size: 12px; font-weight: 700; align-self: flex-end; }
        .ld2-wrow-val-dim { color: var(--muted); }
        .ld2-widget-gap {
          display: flex; justify-content: space-between; align-items: center;
          padding: 14px 20px; border-top: 1px solid var(--border);
          background: rgba(196,150,58,.04);
        }
        .ld2-gap-label { opacity: .6; }
        .ld2-gap-val { font-family: var(--H); font-size: 28px; font-weight: 900; letter-spacing: -0.04em; }
        .ld2-widget-stats {
          display: grid; grid-template-columns: repeat(4,1fr);
          background: var(--border); gap: 1px; border-top: 1px solid var(--border);
        }
        .ld2-wstat {
          background: var(--bg1); padding: 16px 14px;
          display: flex; flex-direction: column; gap: 3px;
        }
        .ld2-wstat-v { font-family: var(--H); font-size: 18px; font-weight: 900; letter-spacing: -0.03em; }
        .ld2-wstat-l { font-size: 8px; opacity: .55; }
        .ld2-widget-footer {
          display: flex; justify-content: space-between;
          padding: 9px 20px; border-top: 1px solid var(--border);
          background: rgba(0,0,0,.25);
        }

        /* MARQUEE */
        .ld2-marquee-wrap {
          overflow: hidden; border-bottom: 1px solid var(--border);
          background: rgba(196,150,58,.025); padding: 14px 0;
        }
        .ld2-marquee {
          display: flex; white-space: nowrap;
          animation: ld2-mq 32s linear infinite; will-change: transform;
        }
        @keyframes ld2-mq { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .ld2-mq-item {
          display: inline-flex; align-items: center; gap: 14px;
          padding: 0 24px; font-family: var(--MONO); font-size: 9px;
          font-weight: 600; letter-spacing: .14em; color: var(--muted); text-transform: uppercase;
        }
        .ld2-mq-sep { color: var(--gold2); opacity: .5; }

        /* STATS */
        .ld2-stats {
          display: grid; grid-template-columns: repeat(6,1fr);
          border-bottom: 1px solid var(--border); background: var(--bg);
        }
        .ld2-stat {
          padding: 40px 24px; border-right: 1px solid var(--border);
          display: flex; flex-direction: column; gap: 6px;
          transition: background .3s;
        }
        .ld2-stat:last-child { border-right: none; }
        .ld2-stat:hover { background: var(--bg1); }
        .ld2-stat-val { font-family: var(--H); font-size: clamp(28px,3.5vw,48px); font-weight: 900; letter-spacing: -0.045em; line-height: 1; }
        .ld2-stat-label { opacity: .85; }
        .ld2-stat-detail { font-size: 11px; color: var(--border2); margin-top: 2px; }

        /* ADVANTAGES */
        .ld2-adv-wrap { padding: 100px 0; border-bottom: 1px solid var(--border); background: var(--bg1); }
        .ld2-sh { display: flex; align-items: center; gap: 24px; margin-bottom: 56px; }
        .ld2-rule { flex: 1; height: 1px; background: var(--border); }
        .ld2-adv-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; }
        .ld2-adv {
          padding: 40px 36px; display: flex; flex-direction: column; gap: 18px;
          position: relative; overflow: hidden; transition: border-color .3s;
        }
        .ld2-adv:hover { border-color: rgba(196,150,58,.3); }
        .ld2-adv-glow {
          position: absolute; top: -40px; right: -40px;
          width: 140px; height: 140px; border-radius: 50%;
          background: radial-gradient(circle, rgba(196,150,58,.08) 0%, transparent 70%);
          pointer-events: none; opacity: 0; transition: opacity .3s;
        }
        .ld2-adv:hover .ld2-adv-glow { opacity: 1; }
        .ld2-adv-top { display: flex; justify-content: space-between; align-items: flex-start; }
        .ld2-adv-kpi { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }
        .ld2-adv-kpi-val { font-family: var(--H); font-size: clamp(28px,3vw,40px); font-weight: 900; letter-spacing: -0.045em; line-height: 1; }
        .ld2-adv-kpi-l { opacity: .6; font-size: 9px; }
        .ld2-adv-title { font-family: var(--H); font-size: clamp(22px,2.5vw,32px); font-weight: 900; letter-spacing: -0.035em; line-height: 1.1; }
        .ld2-adv-body { font-size: 13px; color: var(--muted); line-height: 1.85; flex: 1; }

        /* BAR CHART */
        .ld2-chart-wrap { padding: 100px 0; border-bottom: 1px solid var(--border); background: var(--bg); }
        .ld2-chart-inner { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center; }
        .ld2-chart-h2 { font-family: var(--H); font-size: clamp(36px,5vw,68px); font-weight: 900; letter-spacing: -0.045em; line-height: 1.0; margin-bottom: 20px; }
        .ld2-chart-sub { font-size: 15px; color: var(--muted); line-height: 1.85; max-width: 440px; margin-bottom: 36px; }
        .ld2-chart-panel { background: var(--bg1); border: 1px solid var(--border2); border-radius: 14px; overflow: hidden; }
        .ld2-chart-bar-header { padding: 14px 20px; border-bottom: 1px solid var(--border); background: rgba(255,255,255,.02); }
        .ld2-chart-bars { padding: 24px 20px; display: flex; flex-direction: column; gap: 18px; }
        .ld2-bar-row { display: grid; grid-template-columns: 60px 1fr 140px; align-items: center; gap: 14px; }
        .ld2-bar-day { opacity: .55; font-size: 9px; white-space: nowrap; }
        .ld2-bar-track { height: 8px; background: var(--border); border-radius: 4px; overflow: hidden; position: relative; }
        .ld2-bar-fill {
          height: 100%; background: linear-gradient(90deg, var(--gold), var(--gold2));
          border-radius: 4px; transition: width 1s cubic-bezier(.16,1,.3,1);
          position: relative;
        }
        .ld2-bar-pct {
          position: absolute; right: -24px; top: 50%; transform: translateY(-50%);
          font-family: var(--MONO); font-size: 9px; color: var(--gold2); white-space: nowrap;
        }
        .ld2-bar-label { font-size: 11px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .ld2-chart-footer { padding: 10px 20px; border-top: 1px solid var(--border); background: rgba(0,0,0,.2); }

        /* CATEGORIES */
        .ld2-cats-wrap { padding: 100px 0; border-bottom: 1px solid var(--border); background: var(--bg1); }
        .ld2-cats-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; }
        .ld2-cat {
          padding: 32px 28px; display: flex; flex-direction: column; gap: 12px;
          position: relative; overflow: hidden; transition: border-color .3s, background .3s;
          cursor: pointer;
        }
        .ld2-cat:hover { border-color: rgba(196,150,58,.3); background: rgba(196,150,58,.03); }
        .ld2-cat-glow {
          position: absolute; bottom: -30px; right: -30px;
          width: 100px; height: 100px; border-radius: 50%;
          background: radial-gradient(circle, rgba(196,150,58,.07) 0%, transparent 70%);
          pointer-events: none; opacity: 0; transition: opacity .3s;
        }
        .ld2-cat:hover .ld2-cat-glow { opacity: 1; }
        .ld2-cat-n { opacity: .4; }
        .ld2-cat-title { font-family: var(--H); font-size: 16px; font-weight: 800; letter-spacing: -0.02em; }
        .ld2-cat-desc { color: var(--gold2); opacity: .8; }
        .ld2-cat-arrow {
          color: var(--muted); font-size: 16px; margin-top: auto;
          transition: color .2s, transform .2s;
        }
        .ld2-cat:hover .ld2-cat-arrow { color: var(--gold2); transform: translateX(4px); }

        /* CTA */
        .ld2-cta-wrap {
          padding: 140px 0; position: relative; overflow: hidden;
          background: var(--bg); border-bottom: 1px solid var(--border);
        }
        .ld2-cta-bg { position: absolute; inset: 0; pointer-events: none; }
        .ld2-cta-orb {
          position: absolute; border-radius: 50%;
          background: radial-gradient(circle, rgba(196,150,58,.07) 0%, transparent 65%);
        }
        .ld2-cta-orb-1 { width: 600px; height: 600px; left: -100px; top: -100px; }
        .ld2-cta-orb-2 { width: 500px; height: 500px; right: -60px; bottom: -60px; }
        .ld2-cta-inner { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; text-align: center; }
        .ld2-cta-badge {
          display: inline-block; padding: 6px 16px;
          border: 1px solid rgba(196,150,58,.25); border-radius: 100px;
          background: rgba(196,150,58,.06); color: var(--gold2); margin-bottom: 28px;
        }
        .ld2-cta-h2 {
          font-family: var(--H); font-size: clamp(64px,10vw,140px);
          font-weight: 900; letter-spacing: -0.055em; line-height: 0.88;
          margin-bottom: 28px;
        }
        .ld2-cta-sub { font-size: 16px; color: var(--muted); line-height: 1.85; max-width: 480px; margin-bottom: 44px; }

        /* RESPONSIVE */
        @media (max-width: 1200px) {
          .ld2-stats { grid-template-columns: repeat(3,1fr); }
          .ld2-stat:nth-child(3) { border-right: none; }
          .ld2-stat:nth-child(n+4) { border-top: 1px solid var(--border); }
        }
        @media (max-width: 1080px) { .ld2-hero-inner { grid-template-columns: 1fr 420px; gap: 48px; } }
        @media (max-width: 960px) {
          .ld2-hero-inner { grid-template-columns: 1fr; }
          .ld2-hero-right { max-width: 520px; }
          .ld2-adv-grid { grid-template-columns: 1fr 1fr; }
          .ld2-chart-inner { grid-template-columns: 1fr; }
          .ld2-cats-grid { grid-template-columns: repeat(2,1fr); }
        }
        @media (max-width: 768px) {
          .ld2-stats { grid-template-columns: repeat(2,1fr); }
          .ld2-stat:nth-child(2n) { border-right: none; }
          .ld2-stat:nth-child(n+3) { border-top: 1px solid var(--border); }
          .ld2-adv-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .ld2-h1-l1,.ld2-h1-l2,.ld2-h1-l3 { font-size: clamp(52px,16vw,96px); }
          .ld2-h1-l4 { font-size: clamp(44px,14vw,84px); }
          .ld2-cats-grid { grid-template-columns: 1fr; }
          .ld2-bar-row { grid-template-columns: 52px 1fr; }
          .ld2-bar-label { display: none; }
        }
        @media (max-width: 480px) {
          .ld2-hero { padding-top: calc(var(--nav-h)+56px); }
          .ld2-wstat-v { font-size: 15px; }
        }
      `}</style>
    </>
  )
}

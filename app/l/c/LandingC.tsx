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

const TERMINAL_LINES = [
  { type: 'cmd',  text: '$ centurion init --platform=android' },
  { type: 'ok',   text: '✓ Runtime environment: ready' },
  { type: 'ok',   text: '✓ Sovereign node: initialized' },
  { type: 'ok',   text: '✓ AI advisor: ONLINE' },
  { type: 'ok',   text: '✓ P2P network: 847 nodes connected' },
  { type: 'ok',   text: '✓ Course catalog: 1,400+ loaded' },
  { type: 'info', text: '→ ALL SYSTEMS OPERATIONAL' },
  { type: 'cmd',  text: '$ centurion sync --all' },
  { type: 'ok',   text: '✓ Courses synced: 1,412 modules' },
  { type: 'ok',   text: '✓ Podcasts: 25 series, 111 episodes' },
  { type: 'ok',   text: '✓ AI advisor: awaiting query' },
  { type: 'info', text: '→ Node ready. No central dependency.' },
  { type: 'cmd',  text: '$ centurion run --node=yours' },
  { type: 'ok',   text: '✓ Your node is now live.' },
]

const PILLARS = [
  {
    id: 'SYS/01', title: 'Sovereign infrastructure.',
    body: 'No third-party platform controls your system. Your node, your data, your rules. Built to operate independently of any single provider.',
    tags: ['P2P', 'DISTRIBUTED', 'SOVEREIGN'],
  },
  {
    id: 'SYS/02', title: 'Autonomous intelligence.',
    body: 'AI advisor and P2P network coordinate continuously — analytics, growth, content, DevOps. The system self-corrects and improves over time.',
    tags: ['AI ADVISOR', 'AUTONOMOUS', 'SELF-HEALING'],
  },
  {
    id: 'SYS/03', title: 'Future-proof by design.',
    body: 'Every component is modular and upgradeable. New models, new tools, new integrations — the system absorbs them without disruption.',
    tags: ['MODULAR', 'UPGRADEABLE', 'COMPOUNDING'],
  },
]

const AGENTS = [
  ['01', 'Architect'],   ['02', 'Frontend'],    ['03', 'Backend'],
  ['04', 'Security'],    ['05', 'Copywriter'],   ['06', 'SEO'],
  ['07', 'DevOps'],      ['08', 'Compliance'],   ['09', 'Analytics'],
  ['10', 'Finance'],     ['11', 'Growth'],       ['12', 'Support'],
  ['13', 'Content'],     ['14', 'Researcher'],   ['15', 'QA'],
  ['16', 'Designer'],    ['17', 'Integrations'], ['18', 'Memory'],
]

export default function LandingC() {
  const [time, setTime] = useState('')
  const [typedLines, setTypedLines] = useState<typeof TERMINAL_LINES>([])
  const [statsRef, statsInView] = useInView()
  const [pillarsRef, pillarsInView] = useInView()
  const [agentsRef, agentsInView] = useInView()
  const [agentPulse, setAgentPulse] = useState<Set<number>>(new Set())

  const v1 = useCountUp(1400, 1600, statsInView)
  const v2 = useCountUp(847, 1400, statsInView)

  // Live clock
  useEffect(() => {
    const update = () => {
      const d = new Date()
      const hh = String(d.getHours()).padStart(2, '0')
      const mm = String(d.getMinutes()).padStart(2, '0')
      const ss = String(d.getSeconds()).padStart(2, '0')
      setTime(`${hh}:${mm}:${ss}`)
    }
    update()
    const t = setInterval(update, 1000)
    return () => clearInterval(t)
  }, [])

  // Terminal typing animation
  useEffect(() => {
    let line = 0
    const next = () => {
      if (line >= TERMINAL_LINES.length) return
      setTypedLines(prev => [...prev, TERMINAL_LINES[line]])
      line++
      const delay = TERMINAL_LINES[line - 1].type === 'cmd' ? 480 : 180
      setTimeout(next, delay)
    }
    const t = setTimeout(next, 600)
    return () => clearTimeout(t)
  }, [])

  // Agent random pulse
  useEffect(() => {
    if (!agentsInView) return
    const interval = setInterval(() => {
      const idx = Math.floor(Math.random() * AGENTS.length)
      setAgentPulse(prev => {
        const next = new Set(prev)
        next.add(idx)
        setTimeout(() => setAgentPulse(p => { const n = new Set(p); n.delete(idx); return n }), 800)
        return next
      })
    }, 350)
    return () => clearInterval(interval)
  }, [agentsInView])

  return (
    <>
      {/* ── HERO ── */}
      <section className="c-hero">
        <div className="c-hero-layout">
          {/* Left: content */}
          <div className="c-hero-left">
            <div className="c-status-bar">
              <span className="c-status-dot" />
              <span className="cat-num" style={{ color: 'var(--gold2)' }}>SYSTEM STATUS — OPERATIONAL</span>
              <span className="c-status-clock cat-num">{time}</span>
            </div>
            <h1 className="c-h1">
              <span className="c-h1-line">Infrastructure</span>
              <span className="c-h1-line">you own.</span>
              <span className="c-h1-line grad-text">Intelligence</span>
              <span className="c-h1-line grad-text">you control.</span>
            </h1>
            <p className="c-hero-sub">
              AI-powered P2P platform. 1,400+ courses, exclusive podcasts, personal AI advisor.
              No central dependency. Download the node.
            </p>
            <div className="c-hero-cta">
              <DownloadButtons size="lg" />
            </div>
            <div className="c-tech-note">
              <span className="cat-num" style={{ color: 'var(--gold2)' }}>$ ./centurion --install --platform=android</span>
              <span className="cat-num" style={{ opacity: .4 }}>· No credit card required</span>
            </div>
          </div>

          {/* Right: terminal */}
          <div className="c-terminal">
            <div className="c-term-header">
              <div className="c-term-dots">
                <span className="c-dot c-dot--r" />
                <span className="c-dot c-dot--y" />
                <span className="c-dot c-dot--g" />
              </div>
              <span className="cat-num c-term-title">centurion — node/1</span>
              <span className="cat-num c-term-time">{time}</span>
            </div>
            <div className="c-feed">
              {typedLines.map((line, i) => (
                <div key={i} className={`c-line c-line--${line.type}`}>
                  <span className="c-line-text">{line.text}</span>
                  {i === typedLines.length - 1 && <span className="c-cursor">█</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS BAND ── */}
      <div ref={statsRef as React.RefObject<HTMLDivElement>} className="c-stats">
        {[
          { val: `${v1}+`, label: 'Courses available', sub: 'across all disciplines' },
          { val: `${v2}`, label: 'P2P nodes active', sub: 'right now' },
          { val: '24/7', label: 'AI advisor active', sub: 'always online' },
          { val: '0', label: 'Credit card required', sub: 'free to download' },
        ].map((s, i) => (
          <div key={i} className="c-stat">
            <div className="c-stat-val grad-text">{s.val}</div>
            <div className="c-stat-label cat-num">{s.label}</div>
            <div className="c-stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* ── PILLARS ── */}
      <section className="c-pillars-section">
        <div ref={pillarsRef as React.RefObject<HTMLDivElement>} className="container">
          <div className="c-section-head">
            <span className="cat-num">ARCHITECTURE — P2P DISTRIBUTED INTELLIGENCE</span>
            <div className="c-rule" />
          </div>
          <div className="c-pillars-grid">
            {PILLARS.map((p, i) => (
              <div
                key={i}
                className="c-pillar glass-card"
                style={{ animationDelay: `${i * 0.14}s`, animationPlayState: pillarsInView ? 'running' : 'paused' } as React.CSSProperties}
              >
                <div className="c-pillar-top">
                  <span className="cat-num c-pillar-id">{p.id}</span>
                  <div className="c-pillar-pulse" />
                </div>
                <h3 className="c-pillar-title">{p.title}</h3>
                <p className="c-pillar-body">{p.body}</p>
                <div className="c-pillar-tags">
                  {p.tags.map(t => <span key={t} className="c-tag cat-num">{t}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── NETWORK VISUAL ── */}
      <section className="c-network-section">
        <div className="container">
          <div className="c-section-head">
            <span className="cat-num">ACTIVE AGENT ROSTER — CENTURION NETWORK</span>
            <div className="c-rule" />
            <span className="cat-num c-net-count" style={{ opacity: .5, whiteSpace: 'nowrap' }}>18 ACTIVE NODES</span>
          </div>
          <div ref={agentsRef as React.RefObject<HTMLDivElement>} className="c-agents-grid">
            {AGENTS.map(([id, role], i) => (
              <div key={i} className={`c-agent${agentPulse.has(i) ? ' c-agent--pulse' : ''}`}>
                <span className={`c-agent-dot${agentPulse.has(i) ? ' c-agent-dot--active' : ''}`} />
                <span className="cat-num c-agent-id">{id}</span>
                <span className="c-agent-role">{role}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="c-cta">
        <div className="container c-cta-inner">
          <div className="c-cta-term">
            <span className="cat-num" style={{ color: 'var(--gold2)' }}>$ centurion init --node=yours</span>
          </div>
          <h2 className="c-cta-h2">
            Download the node.<br />
            <span className="grad-text">Own the system.</span>
          </h2>
          <p className="c-cta-sub">
            No cloud lock-in. No subscription to a platform you don't control.
            Centurion installs on your device and operates as your own distributed intelligence node.
          </p>
          <DownloadButtons size="lg" />
          <p className="cat-num" style={{ marginTop: 20, opacity: .35 }}>
            Android APK · Offline-capable · No credit card required
          </p>
        </div>
      </section>

      <style>{`
        /* HERO */
        .c-hero {
          border-bottom: 1px solid var(--border);
          background: linear-gradient(120deg, rgba(196,150,58,0.04) 0%, transparent 50%);
          overflow: hidden;
        }
        .c-hero-layout {
          display: grid;
          grid-template-columns: 1fr 520px;
          min-height: 100vh;
          align-items: stretch;
        }
        .c-hero-left {
          padding: calc(var(--nav-h) + 80px) var(--page-px) 80px;
          display: flex; flex-direction: column; justify-content: center;
          border-right: 1px solid var(--border);
          gap: 0;
        }
        .c-status-bar {
          display: flex; align-items: center; gap: 14px;
          margin-bottom: 44px; padding: 10px 0;
          border-bottom: 1px solid var(--border);
        }
        .c-status-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #3fb950; flex-shrink: 0;
          animation: c-blink 2s ease-in-out infinite;
          box-shadow: 0 0 8px rgba(63,185,80,0.6);
        }
        @keyframes c-blink {
          0%, 100% { opacity: 1; }
          50% { opacity: .35; }
        }
        .c-status-clock {
          margin-left: auto;
          font-variant-numeric: tabular-nums;
          color: var(--gold2);
          opacity: .6;
        }
        .c-h1 {
          font-family: var(--H); font-weight: 900;
          letter-spacing: -0.053em; line-height: 0.88;
          margin-bottom: 36px;
          display: flex; flex-direction: column;
        }
        .c-h1-line {
          font-size: clamp(48px, 8vw, 110px);
          display: block;
          animation: c-reveal .7s cubic-bezier(.16,1,.3,1) both;
        }
        .c-h1-line:nth-child(1) { animation-delay: .06s; }
        .c-h1-line:nth-child(2) { animation-delay: .13s; }
        .c-h1-line:nth-child(3) { animation-delay: .20s; }
        .c-h1-line:nth-child(4) { animation-delay: .27s; }
        @keyframes c-reveal {
          from { opacity: 0; transform: translateY(32px); }
          to   { opacity: 1; transform: none; }
        }
        .c-hero-sub {
          font-size: 16px; color: var(--muted); line-height: 1.8;
          max-width: 480px; margin-bottom: 40px;
        }
        .c-hero-cta { margin-bottom: 28px; }
        .c-tech-note {
          display: inline-flex; align-items: center; gap: 12px;
          background: rgba(0,0,0,0.55); border: 1px solid var(--border);
          border-radius: 7px; padding: 9px 16px; width: fit-content;
          flex-wrap: wrap;
        }

        /* TERMINAL */
        .c-terminal {
          background: rgba(5,6,9,0.95);
          display: flex; flex-direction: column; overflow: hidden;
          border-left: 1px solid var(--border);
        }
        .c-term-header {
          display: flex; align-items: center; gap: 8px;
          padding: 13px 20px;
          background: rgba(255,255,255,0.03);
          border-bottom: 1px solid var(--border);
          flex-shrink: 0;
        }
        .c-term-dots { display: flex; gap: 7px; margin-right: 4px; }
        .c-dot { width: 12px; height: 12px; border-radius: 50%; flex-shrink: 0; }
        .c-dot--r { background: #ff5f57; }
        .c-dot--y { background: #febc2e; }
        .c-dot--g { background: #28c840; }
        .c-term-title { opacity: .45; flex: 1; margin-left: 4px; }
        .c-term-time { opacity: .4; font-variant-numeric: tabular-nums; }
        .c-feed {
          flex: 1; overflow-y: auto; overflow-x: hidden;
          padding: 24px 24px 32px;
          display: flex; flex-direction: column; gap: 3px;
          scrollbar-width: none;
          mask-image: linear-gradient(to bottom, transparent 0%, black 8%, black 88%, transparent 100%);
        }
        .c-feed::-webkit-scrollbar { display: none; }
        .c-line {
          display: flex; align-items: center; gap: 8px;
          padding: 4px 0;
          border-bottom: 1px solid rgba(255,255,255,0.03);
          animation: c-line-in .2s ease both;
        }
        @keyframes c-line-in {
          from { opacity: 0; transform: translateY(-3px); }
          to   { opacity: 1; transform: none; }
        }
        .c-line--cmd .c-line-text {
          font-family: var(--MONO); font-size: 11px;
          color: var(--gold2); letter-spacing: .04em;
        }
        .c-line--ok .c-line-text {
          font-family: var(--MONO); font-size: 10px;
          color: rgba(63,185,80,0.85); letter-spacing: .03em;
        }
        .c-line--info .c-line-text {
          font-family: var(--MONO); font-size: 10px;
          color: rgba(232,184,75,0.8); letter-spacing: .04em;
        }
        .c-cursor {
          font-family: var(--MONO); font-size: 12px;
          color: var(--gold2); margin-left: 4px;
          animation: c-blink 1s step-end infinite;
        }

        /* STATS */
        .c-stats {
          display: grid; grid-template-columns: repeat(4, 1fr);
          border-bottom: 1px solid var(--border);
          background: var(--border); gap: 1px;
        }
        .c-stat {
          background: var(--bg1);
          padding: 48px 44px;
          display: flex; flex-direction: column; gap: 6px;
          transition: background .3s; cursor: default;
        }
        .c-stat:hover { background: var(--bg2); }
        .c-stat-val {
          font-family: var(--MONO);
          font-size: clamp(36px, 5vw, 62px);
          font-weight: 700; letter-spacing: -0.04em; line-height: 1;
        }
        .c-stat-label { color: var(--fg); opacity: .85; margin-top: 4px; }
        .c-stat-sub { font-size: 11px; color: var(--border2); }

        /* PILLARS */
        .c-pillars-section { padding: 120px 0; border-bottom: 1px solid var(--border); }
        .c-section-head {
          display: flex; align-items: center; gap: 24px; margin-bottom: 64px;
        }
        .c-rule { flex: 1; height: 1px; background: var(--border); }
        .c-net-count { white-space: nowrap; }
        .c-pillars-grid {
          display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;
        }
        .c-pillar {
          padding: 44px 40px;
          display: flex; flex-direction: column; gap: 18px;
          opacity: 0;
          animation: c-pillar-in .65s cubic-bezier(.16,1,.3,1) both;
          transition: border-color .3s, background .3s;
        }
        .c-pillar:hover {
          border-color: rgba(196,150,58,0.3);
          background: rgba(196,150,58,0.04);
        }
        @keyframes c-pillar-in {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: none; }
        }
        .c-pillar-top { display: flex; align-items: center; justify-content: space-between; }
        .c-pillar-id { color: var(--gold2); }
        .c-pillar-pulse {
          width: 8px; height: 8px; border-radius: 50%;
          background: #3fb950; opacity: .6;
          animation: c-blink 2.5s ease-in-out infinite;
        }
        .c-pillar-title {
          font-family: var(--H); font-size: clamp(20px, 2.2vw, 28px);
          font-weight: 900; letter-spacing: -0.03em; line-height: 1.1;
        }
        .c-pillar-body {
          font-size: 13px; color: var(--muted); line-height: 1.85; flex: 1;
        }
        .c-pillar-tags {
          display: flex; flex-wrap: wrap; gap: 6px;
          padding-top: 18px; border-top: 1px solid var(--border);
        }
        .c-tag {
          padding: 4px 11px; font-size: 9px;
          background: rgba(196,150,58,0.06);
          border: 1px solid rgba(196,150,58,0.16);
          border-radius: 4px; color: var(--gold2);
        }

        /* AGENTS */
        .c-network-section { border-bottom: 1px solid var(--border); background: var(--bg1); }
        .c-agents-grid {
          display: grid; grid-template-columns: repeat(6, 1fr);
          background: var(--border); gap: 1px;
        }
        .c-agent {
          background: var(--bg1);
          padding: 22px 24px;
          display: flex; align-items: center; gap: 10px;
          transition: background .2s;
          cursor: default;
        }
        .c-agent:hover, .c-agent--pulse { background: var(--bg2); }
        .c-agent-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: rgba(63,185,80,0.5); flex-shrink: 0;
          transition: background .2s, box-shadow .2s;
        }
        .c-agent-dot--active {
          background: #3fb950;
          box-shadow: 0 0 8px rgba(63,185,80,0.8);
        }
        .c-agent-id { font-size: 9px; color: var(--border2); }
        .c-agent-role {
          font-family: var(--H); font-size: 13px;
          font-weight: 700; letter-spacing: -.01em;
        }

        /* CTA */
        .c-cta {
          padding: 140px 0;
          background: radial-gradient(ellipse 80% 60% at 20% 50%, rgba(196,150,58,0.07) 0%, transparent 65%);
          border-bottom: 1px solid var(--border);
        }
        .c-cta-inner { max-width: 760px; display: flex; flex-direction: column; gap: 0; }
        .c-cta-term {
          display: inline-flex;
          background: rgba(0,0,0,0.6); border: 1px solid var(--border);
          border-radius: 6px; padding: 8px 16px;
          width: fit-content; margin-bottom: 36px;
        }
        .c-cta-h2 {
          font-family: var(--H);
          font-size: clamp(48px, 8.5vw, 120px);
          font-weight: 900; letter-spacing: -0.055em; line-height: 0.87;
          margin-bottom: 28px;
        }
        .c-cta-sub {
          font-size: 16px; color: var(--muted); line-height: 1.8;
          max-width: 540px; margin-bottom: 44px;
        }

        /* RESPONSIVE */
        @media (max-width: 1100px) {
          .c-hero-layout { grid-template-columns: 1fr 400px; }
          .c-agents-grid { grid-template-columns: repeat(4, 1fr); }
        }
        @media (max-width: 900px) {
          .c-hero-layout { grid-template-columns: 1fr; }
          .c-hero-left { border-right: none; padding-top: calc(var(--nav-h) + 56px); }
          .c-terminal { border-left: none; border-top: 1px solid var(--border); max-height: 340px; }
          .c-stats { grid-template-columns: repeat(2, 1fr); }
          .c-pillars-grid { grid-template-columns: 1fr; }
          .c-agents-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 640px) {
          .c-h1-line { font-size: clamp(40px, 13vw, 80px); }
          .c-agents-grid { grid-template-columns: repeat(2, 1fr); }
          .c-stat { padding: 32px 28px; }
        }
        @media (max-width: 480px) {
          .c-pillars-section { padding: 80px 0; }
          .c-cta { padding: 96px 0; }
        }
      `}</style>
    </>
  )
}

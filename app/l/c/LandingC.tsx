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

const LINES = [
  { agent: 'Agent/09 · Analytics', event: 'Audience sync complete — 3 segments updated' },
  { agent: 'Agent/06 · SEO',       event: 'Sitemap regenerated — 1,247 URLs indexed' },
  { agent: 'Agent/11 · Growth',    event: 'Affiliate commission calculated — ref:92841' },
  { agent: 'Agent/04 · Security',  event: 'Auth token rotated — session hardened' },
  { agent: 'Agent/18 · Memory',    event: 'Context snapshot saved — 4,218 vectors' },
  { agent: 'Agent/03 · Backend',   event: 'Webhook received — purchase event processed' },
  { agent: 'Agent/02 · Frontend',  event: 'Cache invalidated — CDN edge refreshed' },
  { agent: 'Agent/14 · Research',  event: 'Market scan complete — 12 signals logged' },
  { agent: 'Agent/12 · Support',   event: 'Ticket #4491 triaged — draft generated' },
  { agent: 'Agent/07 · DevOps',    event: 'Health check passed — all nodes operational' },
  { agent: 'Agent/05 · Copy',      event: 'Email sequence updated — 3 variants live' },
  { agent: 'Agent/13 · Content',   event: 'Course description revised — published' },
]

const PILLARS = [
  {
    id: 'SYS/01', title: 'Sovereign infrastructure.',
    body: 'No third-party platform controls your system. Your node, your data, your rules. Designed to operate independently of any single provider.',
    tags: ['P2P', 'DISTRIBUTED', 'SOVEREIGN'],
  },
  {
    id: 'SYS/02', title: 'Autonomous intelligence.',
    body: 'AI advisor and P2P network coordinate continuously — analytics, growth, content, DevOps. The system shares context, self-corrects, and improves over time.',
    tags: ['AI ADVISOR', 'AUTONOMOUS', 'SELF-HEALING'],
  },
  {
    id: 'SYS/03', title: 'Future-proof by design.',
    body: 'Every component is modular and upgradeable. New models, new tools, new integrations — absorbed without disruption. Built to compound over time.',
    tags: ['MODULAR', 'UPGRADEABLE', 'COMPOUNDING'],
  },
]

const AGENTS = [
  ['01','Architect'],['02','Frontend'],['03','Backend'],
  ['04','Security'], ['05','Copywriter'],['06','SEO'],
  ['07','DevOps'],   ['08','Compliance'],['09','Analytics'],
  ['10','Finance'],  ['11','Growth'],    ['12','Support'],
  ['13','Content'],  ['14','Researcher'],['15','QA'],
  ['16','Designer'], ['17','Integrations'],['18','Memory'],
]

function TerminalFeed() {
  const [time, setTime] = useState('')
  const [visibleLines, setVisibleLines] = useState(0)

  useEffect(() => {
    const tick = () => {
      const now = new Date()
      setTime(`${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`)
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (visibleLines >= LINES.length) return
    const t = setTimeout(() => setVisibleLines(v => v + 1), 260)
    return () => clearTimeout(t)
  }, [visibleLines])

  return (
    <div className="lc2-terminal">
      <div className="lc2-term-bar">
        <span className="lc2-dot lc2-dot-r" />
        <span className="lc2-dot lc2-dot-y" />
        <span className="lc2-dot lc2-dot-g" />
        <span className="cat-num lc2-term-title">centurion — live ops</span>
        <span className="cat-num lc2-term-time">{time}</span>
      </div>
      <div className="lc2-feed">
        <div className="lc2-feed-prompt">
          <span className="lc2-prompt-sym">$</span>
          <span className="lc2-prompt-cmd">centurion --stream --live</span>
        </div>
        {LINES.slice(0, visibleLines).map((l, i) => (
          <div key={i} className="lc2-feed-row lc2-feed-row-in">
            <span className="lc2-feed-agent">{l.agent}</span>
            <span className="lc2-feed-event">{l.event}</span>
          </div>
        ))}
        {visibleLines <= LINES.length && (
          <div className="lc2-cursor-row">
            <span className="lc2-cursor">█</span>
          </div>
        )}
      </div>
    </div>
  )
}

function StatBlock({ val, suffix, label, sub, active }: {
  val: number; suffix: string; label: string; sub: string; active: boolean
}) {
  const c = useCountUp(val, 1600, active)
  return (
    <div className="lc2-stat">
      <div className="lc2-stat-val grad-text">{c.toLocaleString()}{suffix}</div>
      <div className="lc2-stat-label cat-num">{label}</div>
      <div className="lc2-stat-sub">{sub}</div>
    </div>
  )
}

export default function LandingC() {
  const [statsRef, statsInView] = useInView(0.2)
  const [agentsRef, agentsInView] = useInView(0.1)
  const [agentPulse, setAgentPulse] = useState<Set<number>>(new Set())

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
    }, 400)
    return () => clearInterval(interval)
  }, [agentsInView])

  return (
    <>
      {/* HERO */}
      <section className="lc2-hero">
        <div className="lc2-hero-layout">
          {/* Left */}
          <div className="lc2-left">
            <div className="lc2-status-bar">
              <span className="lc2-status-dot" />
              <span className="cat-num lc2-status-text">SYSTEM STATUS — OPERATIONAL</span>
              <span className="cat-num lc2-status-right">AI ADVISOR ACTIVE</span>
            </div>
            <h1 className="lc2-h1">
              <span className="lc2-h1-top">INFRASTRUCTURE</span>
              <span className="lc2-h1-mid">YOU OWN.</span>
              <span className="lc2-h1-bot grad-text">INTELLIGENCE<br />YOU CONTROL.</span>
            </h1>
            <p className="lc2-sub">
              AI-powered P2P platform. 1,400+ courses, exclusive podcasts, personal AI advisor.
              No central dependency. No lock-in. Download the node.
            </p>
            <div className="lc2-cta-wrap">
              <DownloadButtons size="lg" />
            </div>
            <div className="lc2-cli">
              <span className="lc2-cli-ps">$</span>
              <span className="lc2-cli-cmd">./centurion --install --platform=android</span>
            </div>
          </div>
          {/* Right: terminal */}
          <div className="lc2-right">
            <TerminalFeed />
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="lc2-stats" ref={statsRef}>
        <StatBlock val={1400} suffix="+" label="Courses available" sub="across all disciplines" active={statsInView} />
        <StatBlock val={18}   suffix=""  label="Active AI agents"  sub="coordinating continuously" active={statsInView} />
        <StatBlock val={24}   suffix="/7" label="AI advisor active" sub="always online" active={statsInView} />
        <StatBlock val={0}    suffix=""  label="Credit card required" sub="free to download" active={statsInView} />
      </section>

      {/* PILLARS */}
      <section className="lc2-pillars-wrap">
        <div className="container">
          <div className="lc2-sh">
            <span className="cat-num">ARCHITECTURE — P2P DISTRIBUTED INTELLIGENCE</span>
            <div className="lc2-rule" />
          </div>
          <div className="lc2-pillars">
            {PILLARS.map((p, i) => (
              <div key={i} className="lc2-pillar glass-card">
                <div className="lc2-pillar-glow" />
                <span className="cat-num lc2-pillar-id">{p.id}</span>
                <h3 className="lc2-pillar-title">{p.title}</h3>
                <p className="lc2-pillar-body">{p.body}</p>
                <div className="lc2-pillar-tags">
                  {p.tags.map(t => <span key={t} className="lc2-tag cat-num">{t}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AGENT GRID */}
      <section className="lc2-agents-wrap" ref={agentsRef as React.RefObject<HTMLDivElement>}>
        <div className="container">
          <div className="lc2-sh" style={{ marginBottom: 0 }}>
            <span className="cat-num">ACTIVE AGENT ROSTER — CENTURION NETWORK</span>
            <div className="lc2-rule" />
            <span className="cat-num" style={{ opacity: .45, whiteSpace: 'nowrap' }}>18 NODES ONLINE</span>
          </div>
        </div>
        <div className="lc2-agent-grid">
          {AGENTS.map(([id, role], i) => (
            <div key={i} className={`lc2-agent ${agentPulse.has(i) ? 'lc2-agent--active' : ''}`}>
              <span className={`lc2-agent-dot ${agentPulse.has(i) ? 'lc2-agent-dot--pulse' : ''}`} />
              <span className="cat-num lc2-agent-id">{id}</span>
              <span className="lc2-agent-role">{role}</span>
            </div>
          ))}
        </div>
      </section>

      {/* NETWORK VISUAL */}
      <section className="lc2-network">
        <div className="container">
          <div className="lc2-sh">
            <span className="cat-num">NODE ARCHITECTURE — DISTRIBUTED P2P</span>
            <div className="lc2-rule" />
          </div>
          <div className="lc2-net-diagram">
            <div className="lc2-net-center">
              <div className="lc2-net-ring lc2-net-ring--outer" />
              <div className="lc2-net-ring lc2-net-ring--mid" />
              <div className="lc2-net-core">
                <span className="cat-num lc2-net-label">YOUR NODE</span>
              </div>
              {[0,1,2,3,4,5].map(i => (
                <div key={i} className="lc2-net-spoke" style={{ '--a': `${i * 60}deg` } as React.CSSProperties}>
                  <div className="lc2-net-endpoint" />
                </div>
              ))}
            </div>
            <div className="lc2-net-stats">
              {[
                { k: 'Network health', v: '100%' },
                { k: 'Active nodes', v: '18' },
                { k: 'Data sovereignty', v: 'FULL' },
                { k: 'Central dependency', v: 'NONE' },
              ].map((s, i) => (
                <div key={i} className="lc2-net-stat">
                  <span className="cat-num lc2-ns-key">{s.k}</span>
                  <span className="grad-text lc2-ns-val">{s.v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="lc2-cta">
        <div className="container lc2-cta-inner">
          <div className="lc2-cta-term">
            <span className="lc2-cli-ps">$</span>
            <span className="lc2-cli-cmd">centurion init --node=yours --sovereign=true</span>
          </div>
          <h2 className="lc2-cta-h2">
            Download the node.<br />
            <span className="grad-text">Own the system.</span>
          </h2>
          <p className="lc2-cta-sub">
            No cloud lock-in. No subscription to a platform you don't control.
            Marcus Vance installs on your device and operates as your own distributed intelligence node.
          </p>
          <DownloadButtons size="lg" />
          <p className="cat-num" style={{ marginTop: 20, opacity: .35 }}>
            Android APK · Offline-capable · No credit card required
          </p>
        </div>
      </section>

      <style>{`
        /* HERO */
        .lc2-hero {
          border-bottom: 1px solid var(--border);
          background: linear-gradient(to right, rgba(196,150,58,0.035) 0%, transparent 45%), var(--bg);
          overflow: hidden;
        }
        .lc2-hero-layout {
          display: grid; grid-template-columns: 1fr 460px;
          min-height: calc(100vh - var(--nav-h)); align-items: stretch;
        }
        .lc2-left {
          padding: calc(var(--nav-h) + 80px) var(--page-px) 80px;
          display: flex; flex-direction: column; justify-content: center;
          border-right: 1px solid var(--border);
        }
        .lc2-status-bar {
          display: flex; align-items: center; gap: 12px;
          padding-bottom: 20px; margin-bottom: 44px;
          border-bottom: 1px solid var(--border);
        }
        .lc2-status-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #3fb950; flex-shrink: 0;
          animation: lc2-blink 2s ease-in-out infinite;
          box-shadow: 0 0 8px rgba(63,185,80,0.5);
        }
        @keyframes lc2-blink { 0%,100% { opacity:1; } 50% { opacity:.3; } }
        .lc2-status-text { color: var(--gold2); }
        .lc2-status-right { margin-left: auto; opacity: .45; }
        .lc2-h1 {
          font-family: var(--H); font-weight: 900;
          letter-spacing: -0.055em; line-height: 0.86;
          margin-bottom: 36px; display: flex; flex-direction: column;
        }
        .lc2-h1-top {
          font-size: clamp(44px,7vw,100px);
          color: rgba(242,242,242,0.18);
          animation: lc2-rise .7s cubic-bezier(.16,1,.3,1) both;
        }
        .lc2-h1-mid {
          font-size: clamp(52px,8.5vw,120px);
          animation: lc2-rise .7s .1s cubic-bezier(.16,1,.3,1) both;
        }
        .lc2-h1-bot {
          font-size: clamp(40px,6.5vw,92px);
          animation: lc2-rise .7s .2s cubic-bezier(.16,1,.3,1) both;
        }
        @keyframes lc2-rise { from { opacity:0; transform: translateY(30px); } to { opacity:1; transform:none; } }
        .lc2-sub {
          font-size: 15px; color: var(--muted); line-height: 1.85;
          max-width: 480px; margin-bottom: 36px;
          animation: lc2-rise .7s .3s cubic-bezier(.16,1,.3,1) both;
        }
        .lc2-cta-wrap { margin-bottom: 28px; animation: lc2-rise .7s .4s cubic-bezier(.16,1,.3,1) both; }
        .lc2-cli {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(0,0,0,.5); border: 1px solid var(--border);
          border-radius: 6px; padding: 9px 16px; width: fit-content;
          animation: lc2-rise .7s .5s cubic-bezier(.16,1,.3,1) both;
        }
        .lc2-cli-ps { font-family: var(--MONO); font-size: 11px; color: var(--gold2); }
        .lc2-cli-cmd { font-family: var(--MONO); font-size: 10px; color: var(--muted); letter-spacing: .03em; }

        /* Terminal */
        .lc2-right { display: flex; align-items: stretch; }
        .lc2-terminal {
          flex: 1; display: flex; flex-direction: column;
          background: rgba(0,0,0,.7); overflow: hidden;
        }
        .lc2-term-bar {
          display: flex; align-items: center; gap: 6px;
          padding: 13px 18px; background: rgba(255,255,255,.025);
          border-bottom: 1px solid var(--border); flex-shrink: 0;
        }
        .lc2-dot { width: 11px; height: 11px; border-radius: 50%; flex-shrink: 0; }
        .lc2-dot-r { background: #ff5f57; }
        .lc2-dot-y { background: #febc2e; }
        .lc2-dot-g { background: #28c840; }
        .lc2-term-title { margin-left: 10px; opacity: .45; }
        .lc2-term-time { margin-left: auto; color: var(--gold2); font-size: 9px; opacity: .7; }
        .lc2-feed {
          flex: 1; overflow: hidden; padding: 20px;
          display: flex; flex-direction: column; gap: 0;
          mask-image: linear-gradient(to bottom, transparent 0%, black 10%, black 85%, transparent 100%);
        }
        .lc2-feed-prompt {
          display: flex; align-items: center; gap: 8px;
          padding: 6px 0 12px; border-bottom: 1px solid rgba(255,255,255,.05);
          margin-bottom: 8px;
        }
        .lc2-prompt-sym { font-family: var(--MONO); font-size: 11px; color: var(--gold2); }
        .lc2-prompt-cmd { font-family: var(--MONO); font-size: 10px; color: rgba(242,242,242,.5); }
        .lc2-feed-row {
          display: grid; grid-template-columns: 200px 1fr; gap: 12px;
          padding: 7px 0; border-bottom: 1px solid rgba(255,255,255,.035); align-items: start;
        }
        .lc2-feed-row-in { animation: lc2-row-in .3s ease both; }
        @keyframes lc2-row-in { from { opacity:0; transform: translateY(-4px); } to { opacity:1; transform:none; } }
        .lc2-feed-agent { font-family: var(--MONO); font-size: 9px; color: var(--gold2); letter-spacing: .04em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .lc2-feed-event { font-family: var(--MONO); font-size: 9px; color: var(--muted); line-height: 1.5; }
        .lc2-cursor-row { padding: 8px 0; }
        .lc2-cursor {
          font-family: var(--MONO); font-size: 12px; color: var(--gold2);
          animation: lc2-blink 1s step-end infinite;
        }

        /* STATS */
        .lc2-stats {
          display: grid; grid-template-columns: repeat(4,1fr);
          border-bottom: 1px solid var(--border); background: var(--bg1);
        }
        .lc2-stat {
          padding: 44px var(--page-px); border-right: 1px solid var(--border);
          display: flex; flex-direction: column; gap: 7px;
          transition: background .3s; cursor: default;
        }
        .lc2-stat:last-child { border-right: none; }
        .lc2-stat:hover { background: var(--bg2); }
        .lc2-stat-val { font-family: var(--MONO); font-size: clamp(32px,4.5vw,60px); font-weight: 700; letter-spacing: -0.04em; line-height: 1; }
        .lc2-stat-label { opacity: .85; }
        .lc2-stat-sub { font-size: 11px; color: var(--border2); margin-top: 2px; }

        /* PILLARS */
        .lc2-pillars-wrap { padding: 100px 0; border-bottom: 1px solid var(--border); background: var(--bg); }
        .lc2-sh { display: flex; align-items: center; gap: 24px; margin-bottom: 64px; }
        .lc2-rule { flex: 1; height: 1px; background: var(--border); }
        .lc2-pillars { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; }
        .lc2-pillar {
          padding: 44px 36px; display: flex; flex-direction: column; gap: 18px;
          position: relative; overflow: hidden; transition: border-color .3s;
        }
        .lc2-pillar:hover { border-color: rgba(196,150,58,.3); }
        .lc2-pillar-glow {
          position: absolute; top: -60px; right: -60px;
          width: 160px; height: 160px; border-radius: 50%;
          background: radial-gradient(circle, rgba(196,150,58,.07) 0%, transparent 70%);
          pointer-events: none; transition: opacity .3s;
          opacity: 0;
        }
        .lc2-pillar:hover .lc2-pillar-glow { opacity: 1; }
        .lc2-pillar-id { color: var(--gold2); }
        .lc2-pillar-title {
          font-family: var(--H); font-size: clamp(20px,2.2vw,28px);
          font-weight: 900; letter-spacing: -0.035em; line-height: 1.1;
        }
        .lc2-pillar-body { font-size: 13px; color: var(--muted); line-height: 1.85; flex: 1; }
        .lc2-pillar-tags {
          display: flex; flex-wrap: wrap; gap: 6px;
          padding-top: 18px; border-top: 1px solid var(--border);
        }
        .lc2-tag {
          padding: 3px 10px; background: rgba(196,150,58,.06);
          border: 1px solid rgba(196,150,58,.15); border-radius: 4px;
          color: var(--gold2); font-size: 9px; transition: background .2s, border-color .2s;
        }
        .lc2-pillar:hover .lc2-tag { background: rgba(196,150,58,.1); border-color: rgba(196,150,58,.25); }

        /* AGENTS */
        .lc2-agents-wrap { border-bottom: 1px solid var(--border); background: var(--bg1); }
        .lc2-agents-wrap .lc2-sh { padding: 36px var(--page-px) 0; margin-bottom: 0; }
        .lc2-agent-grid {
          display: grid; grid-template-columns: repeat(6,1fr);
          background: var(--border); gap: 1px; border-top: 1px solid var(--border);
          margin-top: 24px;
        }
        .lc2-agent {
          background: var(--bg1); padding: 18px 22px;
          display: flex; align-items: center; gap: 10px;
          transition: background .2s;
        }
        .lc2-agent:hover { background: var(--bg2); }
        .lc2-agent--active { background: rgba(196,150,58,.05); }
        .lc2-agent-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #3fb950; flex-shrink: 0; opacity: .6;
          transition: all .2s;
        }
        .lc2-agent-dot--pulse {
          opacity: 1;
          box-shadow: 0 0 0 4px rgba(63,185,80,.2);
          animation: lc2-agent-pop .4s ease;
        }
        @keyframes lc2-agent-pop {
          0% { transform: scale(1); }
          50% { transform: scale(1.6); }
          100% { transform: scale(1); }
        }
        .lc2-agent-id { font-size: 9px; color: var(--border2); }
        .lc2-agent-role { font-family: var(--H); font-size: 13px; font-weight: 700; letter-spacing: -.01em; }

        /* NETWORK VISUAL */
        .lc2-network { padding: 80px 0; border-bottom: 1px solid var(--border); background: var(--bg); }
        .lc2-net-diagram { display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center; }
        .lc2-net-center { position: relative; width: 280px; height: 280px; margin: 0 auto; }
        .lc2-net-ring {
          position: absolute; border-radius: 50%;
          border: 1px solid rgba(196,150,58,.12);
          top: 50%; left: 50%; transform: translate(-50%,-50%);
        }
        .lc2-net-ring--outer { width: 260px; height: 260px; animation: lc2-spin 20s linear infinite; }
        .lc2-net-ring--mid { width: 170px; height: 170px; animation: lc2-spin 12s linear infinite reverse; }
        @keyframes lc2-spin { to { transform: translate(-50%,-50%) rotate(360deg); } }
        .lc2-net-core {
          position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%);
          width: 80px; height: 80px; border-radius: 50%;
          background: rgba(196,150,58,.08); border: 1px solid rgba(196,150,58,.3);
          display: flex; align-items: center; justify-content: center; text-align: center;
          z-index: 2;
        }
        .lc2-net-label { font-size: 8px; color: var(--gold2); line-height: 1.4; }
        .lc2-net-spoke {
          position: absolute; top: 50%; left: 50%;
          width: 130px; height: 1px;
          background: linear-gradient(90deg, rgba(196,150,58,.35), rgba(196,150,58,.06));
          transform-origin: 0 50%;
          transform: rotate(var(--a, 0deg));
        }
        .lc2-net-endpoint {
          position: absolute; right: -5px; top: -4px;
          width: 9px; height: 9px; border-radius: 50%;
          background: var(--bg); border: 1px solid rgba(196,150,58,.4);
          box-shadow: 0 0 6px rgba(196,150,58,.2);
        }
        .lc2-net-stats { display: flex; flex-direction: column; gap: 24px; }
        .lc2-net-stat {
          display: flex; justify-content: space-between; align-items: center;
          padding: 18px 24px; background: var(--bg1); border: 1px solid var(--border);
          border-radius: 10px; transition: border-color .3s;
        }
        .lc2-net-stat:hover { border-color: rgba(196,150,58,.2); }
        .lc2-ns-key { opacity: .7; }
        .lc2-ns-val { font-family: var(--H); font-size: 20px; font-weight: 900; letter-spacing: -0.03em; }

        /* CTA */
        .lc2-cta {
          padding: 130px 0;
          background: radial-gradient(ellipse 70% 60% at 25% 50%, rgba(196,150,58,.07) 0%, transparent 65%), var(--bg1);
          border-bottom: 1px solid var(--border);
        }
        .lc2-cta-inner { display: flex; flex-direction: column; max-width: 680px; gap: 0; }
        .lc2-cta-term {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(0,0,0,.5); border: 1px solid var(--border);
          border-radius: 6px; padding: 9px 16px; width: fit-content; margin-bottom: 32px;
        }
        .lc2-cta-h2 {
          font-family: var(--H); font-size: clamp(52px,8vw,108px);
          font-weight: 900; letter-spacing: -0.055em; line-height: 0.88;
          margin-bottom: 28px;
        }
        .lc2-cta-sub {
          font-size: 16px; color: var(--muted); line-height: 1.85;
          max-width: 520px; margin-bottom: 40px;
        }

        /* RESPONSIVE */
        @media (max-width: 1100px) {
          .lc2-hero-layout { grid-template-columns: 1fr 380px; }
          .lc2-agent-grid { grid-template-columns: repeat(4,1fr); }
          .lc2-feed-row { grid-template-columns: 160px 1fr; }
        }
        @media (max-width: 900px) {
          .lc2-hero-layout { grid-template-columns: 1fr; }
          .lc2-left { border-right: none; padding-top: calc(var(--nav-h)+56px); }
          .lc2-right { border-top: 1px solid var(--border); }
          .lc2-terminal { max-height: 300px; }
          .lc2-stats { grid-template-columns: repeat(2,1fr); }
          .lc2-stat:nth-child(2) { border-right: none; }
          .lc2-stat:nth-child(n+3) { border-top: 1px solid var(--border); }
          .lc2-pillars { grid-template-columns: 1fr; }
          .lc2-agent-grid { grid-template-columns: repeat(3,1fr); }
          .lc2-net-diagram { grid-template-columns: 1fr; }
          .lc2-net-center { display: none; }
        }
        @media (max-width: 640px) {
          .lc2-h1-top, .lc2-h1-mid { font-size: clamp(44px,14vw,80px); }
          .lc2-h1-bot { font-size: clamp(36px,11vw,64px); }
          .lc2-agent-grid { grid-template-columns: repeat(2,1fr); }
          .lc2-feed-row { grid-template-columns: 1fr; }
          .lc2-feed-agent { display: none; }
        }
      `}</style>
    </>
  )
}

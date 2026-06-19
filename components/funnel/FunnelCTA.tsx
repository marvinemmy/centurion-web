'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import type { SiteStats } from '@/lib/site-stats'

interface Props { apkUrl: string; stats: SiteStats }

// Génère un compteur stable basé sur la date (seed) + heure de la journée
// pour simuler une activité cohérente sans appels serveur
function getLiveCount(): number {
  const now = new Date()
  const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate()
  const hourSlot = Math.floor(now.getHours() / 2) // granularité 2h
  return 8 + ((seed + hourSlot * 7) % 19) // entre 8 et 26 personnes
}

export default function FunnelCTA({ apkUrl, stats }: Props) {
  const rootRef   = useRef<HTMLElement>(null)
  const titleRef  = useRef<HTMLHeadingElement>(null)
  const subRef    = useRef<HTMLParagraphElement>(null)
  const btnRef    = useRef<HTMLAnchorElement>(null)
  const noteRef   = useRef<HTMLParagraphElement>(null)
  const [liveCount, setLiveCount] = useState<number | null>(null)

  // Affiché côté client uniquement pour éviter l'hydration mismatch
  useEffect(() => {
    setLiveCount(getLiveCount())
    const id = setInterval(() => {
      setLiveCount(getLiveCount())
    }, 120_000) // refresh toutes les 2 minutes
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rootRef.current,
          start: 'top 75%',
          once: true,
        },
      })
      tl.from(titleRef.current, { opacity: 0, y: 40, duration: 1.0, ease: 'power3.out' })
        .from(subRef.current,   { opacity: 0, y: 24, duration: 0.8, ease: 'power2.out' }, '-=0.5')
        .from(btnRef.current,   { opacity: 0, y: 16, scale: .96, duration: 0.7, ease: 'power2.out' }, '-=0.4')
        .from(noteRef.current,  { opacity: 0, duration: 0.6, ease: 'power2.out' }, '-=0.3')
    }, rootRef)
    return () => ctx.revert()
  }, [])

  return (
    <section className="fcta2-section" ref={rootRef}>
      {/* background glow */}
      <div className="fcta2-glow" aria-hidden />
      <div className="fcta2-grid" aria-hidden />

      <div className="fcta2-inner">
        <div className="fcta2-label">
          <span className="fcta2-label-txt">MARCUS VANCE — 2026</span>
          <div className="fcta2-label-line" />
        </div>

        <h2 className="fcta2-title" ref={titleRef}>
          One download.<br />
          <em className="grad-text" style={{ fontStyle: 'normal' }}>
            Everything changes.
          </em>
        </h2>

        <p className="fcta2-sub" ref={subRef}>
          {stats.courseCount} courses. Exclusive podcasts. AI coaching. P2P network.
          All of it in one app, free to download, no credit card required.
        </p>

        {liveCount !== null && (
          <div className="fcta2-live-bar">
            <span className="fcta2-live-dot" aria-hidden />
            <span className="fcta2-live-txt">
              <strong>{liveCount}</strong> people downloading right now
            </span>
          </div>
        )}

        <a href={apkUrl} className="fcta2-btn" ref={btnRef} download>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}>
            <path d="M12 16l-5-5h3V4h4v7h3l-5 5zm-7 3h14v2H5v-2z"/>
          </svg>
          Download Marcus Vance — Free
        </a>

        <p className="fcta2-note" ref={noteRef}>
          Android APK · Direct download · No App Store · No credit card
        </p>

        <div className="fcta2-trust">
          {[
            { n: `${Math.round(stats.studentCount / 1000)}K+`, l: 'entrepreneurs trained' },
            { n: `${stats.courseCount}`, l: 'premium courses' },
            { n: `${stats.rating}/5`, l: 'average rating' },
          ].map((s, i) => (
            <div key={i} className="fcta2-trust-item">
              <span className="fcta2-trust-n">{s.n}</span>
              <span className="fcta2-trust-l">{s.l}</span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .fcta2-section {
          position: relative;
          min-height: 100svh;
          display: flex;
          align-items: center;
          justify-content: center;
          border-top: 1px solid var(--border);
          background: var(--bg);
          overflow: hidden;
        }
        .fcta2-glow {
          position: absolute;
          top: 0; left: 50%;
          transform: translateX(-50%);
          width: 80%;
          height: 60%;
          background: radial-gradient(ellipse 80% 60% at 50% 0%, rgba(196,150,58,.1) 0%, transparent 70%);
          pointer-events: none;
        }
        .fcta2-grid {
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,.014) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.014) 1px, transparent 1px);
          background-size: 72px 72px;
          mask-image: radial-gradient(ellipse 100% 80% at 50% 0%, black 0%, transparent 100%);
          pointer-events: none;
        }
        .fcta2-inner {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 100px var(--page-px) 120px;
          max-width: 900px;
          margin: 0 auto;
          width: 100%;
        }
        .fcta2-label {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 56px;
          width: 100%;
          max-width: 500px;
        }
        .fcta2-label-txt {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .18em;
          text-transform: uppercase;
          color: var(--muted);
          white-space: nowrap;
        }
        .fcta2-label-line { flex: 1; height: 1px; background: var(--border); }
        .fcta2-title {
          font-family: var(--H);
          font-size: clamp(52px, 9vw, 130px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.88;
          margin-bottom: 36px;
        }
        .fcta2-sub {
          font-size: clamp(15px, 1.6vw, 18px);
          color: var(--muted);
          line-height: 1.8;
          max-width: 540px;
          margin-bottom: 28px;
        }
        .fcta2-live-bar {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 24px;
          background: rgba(0,255,136,.06);
          border: 1px solid rgba(0,255,136,.18);
          border-radius: 100px;
          padding: 8px 20px;
        }
        .fcta2-live-dot {
          width: 7px; height: 7px;
          border-radius: 50%;
          background: #00ff88;
          flex-shrink: 0;
          animation: fcta2Pulse 2s ease-in-out infinite;
        }
        @keyframes fcta2Pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: .4; transform: scale(.7); }
        }
        .fcta2-live-txt {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: rgba(0,255,136,.8);
        }
        .fcta2-live-txt strong {
          color: #00ff88;
          font-weight: 700;
        }
        .fcta2-btn {
          display: inline-flex;
          align-items: center;
          gap: 14px;
          background: linear-gradient(135deg, var(--gold) 0%, var(--gold2) 100%);
          color: #000;
          font-family: var(--H);
          font-size: clamp(15px, 1.8vw, 19px);
          font-weight: 800;
          letter-spacing: -.025em;
          padding: 20px 52px;
          border-radius: 100px;
          text-decoration: none;
          transition: opacity .2s, transform .2s, box-shadow .3s;
          box-shadow: 0 0 0 0 rgba(196,150,58,0);
          margin-bottom: 20px;
        }
        .fcta2-btn:hover {
          opacity: .9;
          transform: translateY(-2px);
          box-shadow: 0 12px 48px rgba(196,150,58,.32), 0 0 80px rgba(196,150,58,.12);
        }
        .fcta2-note {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: var(--muted);
          opacity: .5;
          margin-bottom: 72px;
        }
        .fcta2-trust {
          display: flex;
          align-items: center;
          gap: 48px;
          flex-wrap: wrap;
          justify-content: center;
          border-top: 1px solid var(--border);
          padding-top: 40px;
          width: 100%;
          max-width: 600px;
        }
        .fcta2-trust-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }
        .fcta2-trust-n {
          font-family: var(--H);
          font-size: clamp(22px, 2.5vw, 32px);
          font-weight: 900;
          letter-spacing: -0.04em;
          background: linear-gradient(135deg, var(--gold), var(--gold2));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1;
        }
        .fcta2-trust-l {
          font-family: var(--MONO);
          font-size: 8px;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: var(--muted);
        }

        @media (max-width: 640px) {
          .fcta2-inner { padding: 72px var(--page-px) 88px; }
          .fcta2-title { font-size: clamp(44px, 13vw, 88px); margin-bottom: 28px; }
          .fcta2-btn { font-size: 14px; padding: 17px 36px; gap: 10px; }
          .fcta2-trust { gap: 28px; padding-top: 28px; }
        }
        @media (max-width: 400px) {
          .fcta2-trust { gap: 20px; }
        }
      `}</style>
    </section>
  )
}

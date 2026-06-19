'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { IMG } from '@/lib/storage'
import { gsap } from 'gsap'
import type { SiteStats } from '@/lib/site-stats'

interface Props {
  stats: SiteStats
  apkUrl: string
}

function getLiveDownloaders(): number {
  const now = new Date()
  const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate()
  const hourSlot = Math.floor(now.getHours() / 2)
  return 8 + ((seed + hourSlot * 7) % 19)
}

export default function FunnelHero({ stats, apkUrl }: Props) {
  const rootRef   = useRef<HTMLElement>(null)
  const line1Ref  = useRef<HTMLDivElement>(null)
  const line2Ref  = useRef<HTMLDivElement>(null)
  const line3Ref  = useRef<HTMLDivElement>(null)
  const subRef    = useRef<HTMLDivElement>(null)
  const ctaRef    = useRef<HTMLDivElement>(null)
  const imgRef    = useRef<HTMLDivElement>(null)
  const [liveCount, setLiveCount] = useState<number | null>(null)

  useEffect(() => {
    setLiveCount(getLiveDownloaders())
    const id = setInterval(() => setLiveCount(getLiveDownloaders()), 120_000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.1 })
      tl.from([line1Ref.current, line2Ref.current, line3Ref.current], {
        clipPath: 'inset(0 0 100% 0)',
        duration: 1.05,
        stagger: 0.1,
        ease: 'power4.inOut',
      })
        .from(imgRef.current, { opacity: 0, scale: 1.04, duration: 1.2, ease: 'power3.out' }, '-=0.8')
        .from(subRef.current, { opacity: 0, y: 20, duration: 0.8, ease: 'power2.out' }, '-=0.5')
        .from(ctaRef.current, { opacity: 0, y: 16, duration: 0.7, ease: 'power2.out' }, '-=0.4')
    }, rootRef)
    return () => ctx.revert()
  }, [])

  return (
    <section className="fh-root" ref={rootRef}>
      {/* bg elements */}
      <div className="fh-grid" aria-hidden />
      <div className="fh-glow" aria-hidden />

      {/* ── minimal funnel header ── */}
      <header className="fh-header">
        <a href="/" className="fh-logo-link">
          <img src="/logo.png" alt="Marcus Vance" className="fh-logo" />
        </a>
        <a href={apkUrl} className="fh-header-cta" download>
          Download Free →
        </a>
      </header>

      {/* ── main layout ── */}
      <div className="fh-layout">

        {/* LEFT: text */}
        <div className="fh-col-text">
          <div className="fh-eyebrow">
            <span className="fh-live-dot" aria-hidden />
            <span className="fh-eyebrow-txt">MARCUS VANCE — CENTURION PLATFORM</span>
          </div>

          <h1 className="fh-headline">
            <div className="fh-line" ref={line1Ref}>
              <span className="fh-word fh-bold">LEARN.</span>
            </div>
            <div className="fh-line" ref={line2Ref}>
              <span className="fh-word fh-thin">EXECUTE.</span>
            </div>
            <div className="fh-line" ref={line3Ref}>
              <span className="fh-word fh-grad grad-text">EARN.</span>
            </div>
          </h1>

          <div ref={subRef} className="fh-sub-wrap">
            <p className="fh-sub">
              {stats.courseCount} premium courses · Exclusive podcasts · AI coaching.
              <br />
              One app. Free to download. No App Store.
            </p>
          </div>

          <div ref={ctaRef} className="fh-cta-wrap">
            {liveCount !== null && (
              <div className="fh-live-bar">
                <span className="fh-live-dot" aria-hidden />
                <span className="fh-live-txt">
                  <strong>{liveCount}</strong> people downloading right now
                </span>
              </div>
            )}
            <a href={apkUrl} className="fh-btn-primary" download>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}>
                <path d="M12 16l-5-5h3V4h4v7h3l-5 5zm-7 3h14v2H5v-2z"/>
              </svg>
              Download Marcus Vance — Free
            </a>
            <div className="fh-trust-row">
              <span className="fh-trust-item">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5.5" stroke="var(--gold2)" strokeWidth="1"/><polyline points="3.5,6 5.2,7.8 8.5,4.5" stroke="var(--gold2)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
                Free APK
              </span>
              <span className="fh-trust-item">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5.5" stroke="var(--gold2)" strokeWidth="1"/><polyline points="3.5,6 5.2,7.8 8.5,4.5" stroke="var(--gold2)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
                No credit card
              </span>
              <span className="fh-trust-item">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5.5" stroke="var(--gold2)" strokeWidth="1"/><polyline points="3.5,6 5.2,7.8 8.5,4.5" stroke="var(--gold2)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
                Android
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT: Marcus image */}
        <div className="fh-col-img" ref={imgRef}>
          <div className="fh-img-frame">
            <Image
              src={IMG.marcusProfile}
              alt="Marcus Vance"
              fill
              priority
              sizes="(max-width: 960px) 100vw, 50vw"
              className="fh-portrait"
            />
            <div className="fh-img-gradient" />

            {/* floating stat chip */}
            <div className="fh-chip-stats">
              <div className="fh-chip-stat">
                <span className="fh-chip-n">{stats.courseCount}</span>
                <span className="fh-chip-l">Courses</span>
              </div>
              <div className="fh-chip-divider" />
              <div className="fh-chip-stat">
                <span className="fh-chip-n">{Math.round(stats.studentCount / 1000)}K+</span>
                <span className="fh-chip-l">Students</span>
              </div>
              <div className="fh-chip-divider" />
              <div className="fh-chip-stat">
                <span className="fh-chip-n">{stats.rating}/5</span>
                <span className="fh-chip-l">Rating</span>
              </div>
            </div>

            {/* floating label */}
            <div className="fh-chip-label">
              <span className="fh-chip-label-dot" />
              <span>12,400+ entrepreneurs trained</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .fh-root {
          position: relative;
          min-height: 100svh;
          background: var(--bg);
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        /* bg */
        .fh-grid {
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,.016) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.016) 1px, transparent 1px);
          background-size: 68px 68px;
          mask-image: radial-gradient(ellipse 100% 90% at 50% 0%, black 0%, transparent 100%);
          pointer-events: none;
        }
        .fh-glow {
          position: absolute;
          top: 10%; right: -5%;
          width: 55%; height: 70%;
          background: radial-gradient(ellipse 65% 65% at 70% 35%, rgba(196,150,58,.08) 0%, transparent 70%);
          pointer-events: none;
        }

        /* minimal header */
        .fh-header {
          position: relative;
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px var(--page-px);
          border-bottom: 1px solid var(--border);
        }
        .fh-logo-link { display: flex; }
        .fh-logo { height: 44px; width: auto; }
        .fh-header-cta {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .16em;
          text-transform: uppercase;
          color: var(--gold2);
          border: 1px solid rgba(196,150,58,.35);
          border-radius: 100px;
          padding: 9px 20px;
          text-decoration: none;
          transition: background .2s, border-color .2s, color .2s;
          white-space: nowrap;
        }
        .fh-header-cta:hover {
          background: var(--gold);
          border-color: var(--gold);
          color: #000;
        }

        /* layout */
        .fh-layout {
          flex: 1;
          display: grid;
          grid-template-columns: 1fr 48%;
          position: relative;
          z-index: 1;
          border-top: 1px solid var(--border);
        }

        /* text col */
        .fh-col-text {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 72px var(--page-px) 64px;
          border-right: 1px solid var(--border);
        }
        .fh-eyebrow {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 28px;
        }
        .fh-live-dot {
          width: 7px; height: 7px;
          border-radius: 50%;
          background: var(--gold2);
          animation: fhPulse 2.4s ease-in-out infinite;
          flex-shrink: 0;
        }
        @keyframes fhPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: .4; transform: scale(.7); }
        }
        .fh-eyebrow-txt {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .18em;
          text-transform: uppercase;
          color: var(--muted);
        }
        .fh-headline { width: 100%; }
        .fh-line {
          display: block;
          overflow: hidden;
          line-height: 0.86;
          padding-bottom: .06em;
        }
        .fh-word {
          display: inline-block;
          font-family: var(--H);
          font-size: clamp(60px, 10.5vw, 150px);
          letter-spacing: -0.056em;
        }
        .fh-bold { font-weight: 900; color: var(--fg); }
        .fh-thin { font-weight: 200; color: var(--muted); }
        .fh-grad { font-weight: 900; }

        .fh-sub-wrap { margin-top: 36px; }
        .fh-sub {
          font-size: clamp(14px, 1.4vw, 17px);
          color: var(--muted);
          line-height: 1.8;
          max-width: 460px;
        }

        .fh-cta-wrap { margin-top: 36px; display: flex; flex-direction: column; gap: 12px; }
        .fh-live-bar {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(0,255,136,.06);
          border: 1px solid rgba(0,255,136,.18);
          border-radius: 100px;
          padding: 6px 16px;
          width: fit-content;
        }
        .fh-live-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #00ff88;
          flex-shrink: 0;
          animation: fhLivePulse 2s ease-in-out infinite;
        }
        @keyframes fhLivePulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: .4; transform: scale(.75); }
        }
        .fh-live-txt {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: rgba(0,255,136,.75);
        }
        .fh-live-txt strong { color: #00ff88; }
        .fh-btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          background: linear-gradient(135deg, var(--gold) 0%, var(--gold2) 100%);
          color: #000;
          font-family: var(--H);
          font-size: clamp(14px, 1.5vw, 16px);
          font-weight: 800;
          letter-spacing: -.02em;
          padding: 18px 36px;
          border-radius: 100px;
          text-decoration: none;
          border: none;
          cursor: pointer;
          transition: opacity .2s, transform .2s, box-shadow .2s;
          width: fit-content;
          box-shadow: 0 0 0 0 rgba(196,150,58,0);
        }
        .fh-btn-primary:hover {
          opacity: .9;
          transform: translateY(-1px);
          box-shadow: 0 8px 32px rgba(196,150,58,.28);
        }
        .fh-trust-row {
          display: flex;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
        }
        .fh-trust-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--muted);
        }

        /* image col */
        .fh-col-img {
          position: relative;
          overflow: hidden;
          min-height: 60vh;
        }
        .fh-img-frame { position: absolute; inset: 0; }
        .fh-portrait {
          object-fit: cover;
          object-position: center top;
          filter: brightness(.88) contrast(1.06);
        }
        .fh-img-gradient {
          position: absolute; inset: 0;
          background:
            linear-gradient(to right, rgba(10,10,10,.55) 0%, transparent 35%),
            linear-gradient(to top, rgba(10,10,10,.65) 0%, transparent 40%);
          pointer-events: none;
        }

        /* chips */
        .fh-chip-stats {
          position: absolute;
          bottom: 32px; left: 28px;
          display: flex;
          align-items: center;
          gap: 20px;
          background: rgba(10,10,10,.82);
          border: 1px solid var(--border2);
          border-radius: 14px;
          padding: 16px 22px;
          backdrop-filter: blur(16px);
        }
        .fh-chip-stat { display: flex; flex-direction: column; gap: 3px; text-align: center; }
        .fh-chip-n {
          font-family: var(--H);
          font-size: clamp(18px, 2.2vw, 28px);
          font-weight: 900;
          letter-spacing: -.04em;
          color: var(--gold2);
          line-height: 1;
        }
        .fh-chip-l {
          font-family: var(--MONO);
          font-size: 8px;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: var(--muted);
        }
        .fh-chip-divider { width: 1px; height: 36px; background: var(--border2); flex-shrink: 0; }

        .fh-chip-label {
          position: absolute;
          top: 24px; right: 24px;
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(10,10,10,.78);
          border: 1px solid var(--border2);
          border-radius: 100px;
          padding: 8px 16px;
          backdrop-filter: blur(12px);
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--fg2);
        }
        .fh-chip-label-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: var(--gold2);
          flex-shrink: 0;
          animation: fhPulse 2s ease-in-out infinite;
        }

        /* responsive */
        @media (max-width: 960px) {
          .fh-layout { grid-template-columns: 1fr; }
          .fh-col-text {
            border-right: none;
            border-bottom: 1px solid var(--border);
            padding: 56px var(--page-px) 52px;
          }
          .fh-col-img { min-height: 55vw; max-height: 480px; }
          .fh-word { font-size: clamp(50px, 13vw, 110px); }
        }
        @media (max-width: 640px) {
          .fh-header { padding: 16px 20px; }
          .fh-col-text { padding: 40px 20px 44px; }
          .fh-word { font-size: clamp(46px, 14.5vw, 90px); }
          .fh-btn-primary { font-size: 14px; padding: 16px 28px; }
          .fh-chip-stats { padding: 12px 16px; gap: 14px; left: 16px; bottom: 20px; }
          .fh-chip-label { display: none; }
        }
        @media (max-width: 380px) {
          .fh-word { font-size: clamp(38px, 15vw, 72px); }
        }
      `}</style>
    </section>
  )
}

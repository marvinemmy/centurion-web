'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { IMG } from '@/lib/storage'
import { useTranslations } from 'next-intl'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { SiteStats } from '@/lib/site-stats'

gsap.registerPlugin(ScrollTrigger)

export default function HomeHero({ stats }: { stats: SiteStats }) {
  const t = useTranslations('hero')
  const heroRef     = useRef<HTMLElement>(null)
  const linesRef    = useRef<HTMLDivElement[]>([])
  const counterRefs = useRef<(HTMLSpanElement | null)[]>([])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      // ── ENTRY ANIMATIONS (JS-driven → content always visible in SSR) ──
      if (!reduced) {
        const lines = linesRef.current.filter(Boolean)
        gsap.from(lines, {
          clipPath: 'inset(0 0 100% 0)',
          duration: 1.1,
          stagger:  0.12,
          ease:     'power4.inOut',
          delay:    0.15,
        })
        gsap.from('.vh-anim-meta', { opacity: 0, y: -12, duration: 0.7, ease: 'power2.out', delay: 0.05 })
        gsap.from('.vh-anim-img',  { opacity: 0,         duration: 0.9, ease: 'power2.out', delay: 0.25 })
        gsap.from('.vh-anim-sub',  { opacity: 0, y:  20, duration: 0.9, ease: 'power2.out', delay: 0.8  })
      }

      // ── COUNTERS ──────────────────────────────────────────────────────
      counterRefs.current.forEach(el => {
        if (!el) return
        const target   = parseFloat(el.dataset.target ?? '0')
        const decimals = parseInt(el.dataset.decimals ?? '0', 10)
        const obj      = { value: 0 }
        gsap.to(obj, {
          value:    target,
          duration: 2.4,
          ease:     'power2.out',
          delay:    1.6,
          onUpdate() {
            if (!el) return
            el.textContent = decimals > 0
              ? obj.value.toFixed(decimals)
              : Math.round(obj.value).toLocaleString('en-US')
          },
        })
      })

      if (reduced) return

      // ── SCROLL PARALLAX ───────────────────────────────────────────────
      linesRef.current.forEach((line, i) => {
        if (!line) return
        gsap.to(line, {
          yPercent: -((i + 1) * 5),
          ease:     'none',
          scrollTrigger: { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      })

      // ── MOUSE PARALLAX ────────────────────────────────────────────────
      const onMove = (e: MouseEvent) => {
        const dx = (e.clientX - window.innerWidth / 2) / window.innerWidth
        linesRef.current.forEach((line, i) => {
          if (!line) return
          gsap.to(line, { x: dx * (i + 1) * -8, duration: 2.2, ease: 'power3.out', overwrite: 'auto' })
        })
      }
      window.addEventListener('mousemove', onMove, { passive: true })
      return () => window.removeEventListener('mousemove', onMove)
    }, heroRef)
    return () => ctx.revert()
  }, [])

  const statsItems = [
    { n: stats.studentCount,    suffix: '+',  label: t('stat1'), decimals: 0 },
    { n: stats.courseCount,     suffix: '',   label: t('stat3'), decimals: 0 },
    { n: stats.rating,          suffix: '/5', label: t('stat4'), decimals: 1 },
    { n: stats.satisfactionPct, suffix: '%',  label: t('stat2'), decimals: 0 },
  ]

  return (
    <section className="vh-root" ref={heroRef}>
      {/* Background elements */}
      <div className="vh-bg-grid" aria-hidden />
      <div className="vh-bg-scan" aria-hidden />
      <div className="vh-bg-glow" aria-hidden />

      {/* Top editorial strip */}
      <div className="vh-strip-top vh-anim-meta">
        <div className="vh-strip-left">
          <span className="mono">MARCUS VANCE</span>
          <div className="vh-strip-dot" />
          <span className="mono">EST. 2014</span>
          <div className="vh-strip-dot" />
          <span className="mono">CENTURION PLATFORM</span>
        </div>
        <div className="vh-strip-right">
          <span className="mono">001 / 2026</span>
        </div>
      </div>

      {/* Main layout */}
      <div className="vh-layout">

        {/* ── LEFT: Headline column ────────────────── */}
        <div className="vh-col-headline">
          <div className="vh-headline-wrap">
            {[
              { weight: 'bold',   text: 'COURSES.' },
              { weight: 'thin',   text: 'PODCASTS.' },
              { weight: 'italic', text: 'INTELLIGENCE.' },
              { weight: 'bold',   text: 'ONE' },
              { weight: 'bold',   text: 'APP.' },
            ].map((line, i) => (
              <div
                key={i}
                className="vh-line"
                style={{ '--line-i': i } as React.CSSProperties}
                ref={el => { if (el) linesRef.current[i] = el }}
              >
                <span className={`vh-word vh-${line.weight}${line.weight === 'italic' ? ' grad-text' : ''}`}>
                  {line.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT: Image + meta column ──────────── */}
        <div className="vh-col-image vh-anim-img">
          <div className="vh-img-frame">
            <Image
              src={IMG.marcusProfile}
              alt="Marcus Vance"
              fill
              priority
              sizes="(max-width:1024px) 100vw, 45vw"
              className="vh-portrait"
            />
            <div className="vh-img-grad" />

            {/* Floating chips */}
            <div className="vh-chip vh-chip-tl">
              <span className="cat-num">COURSES</span>
              <span className="cat-num">PODCASTS</span>
              <span className="cat-num">AI NETWORK</span>
            </div>
            <div className="vh-chip vh-chip-br">
              <div className="vh-chip-stat">
                <span className="vh-chip-n">{stats.courseCount}</span>
                <span className="cat-num">Courses</span>
              </div>
              <div className="vh-chip-divider" />
              <div className="vh-chip-stat">
                <span className="vh-chip-n">{Math.round(stats.studentCount / 1000)}K+</span>
                <span className="cat-num">Students</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── BOTTOM BAND ─────────────────────────────── */}
      <div className="vh-bottom-band vh-anim-sub">
        {/* Description + CTA */}
        <div className="vh-bottom-left">
          <p className="vh-desc">{t('sub')}</p>
          <div className="vh-cta">
            <Link href="/download" className="btn-gold" style={{ fontSize: '14px', padding: '16px 36px' }}>
              {t('ctaPrimary')}
            </Link>
            <Link href="/courses" className="btn-outline" style={{ fontSize: '13px', padding: '16px 32px' }}>
              {t('ctaSecondary')}
            </Link>
          </div>
        </div>

        {/* Stats bar */}
        <div className="vh-stats">
          {statsItems.map((s, i) => (
            <div key={i} className="vh-stat">
              <div className="vh-stat-n">
                <span ref={el => { counterRefs.current[i] = el }} data-target={s.n} data-decimals={s.decimals}>0</span>
                {s.suffix}
              </div>
              <div className="vh-stat-l">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="vh-scroll-hint" aria-hidden>
        <div className="vh-scroll-line" />
        <span className="mono" style={{ fontSize: '8px', letterSpacing: '.22em' }}>{t('scroll')}</span>
      </div>

      <style>{`
        /* ── CSS REVEAL ANIMATIONS ───────────────── */
        @keyframes vhLineReveal {
          from { clip-path: inset(0 0 100% 0); }
          to   { clip-path: inset(0 0 0% 0); }
        }
        @keyframes vhFadeDown {
          from { opacity: 0; transform: translateY(-12px); }
          to   { opacity: 1; transform: none; }
        }
        @keyframes vhFadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: none; }
        }
        @keyframes vhFadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes scrollPulse {
          0%   { transform: scaleY(0); transform-origin: top; }
          50%  { transform: scaleY(1); transform-origin: top; }
          100% { transform: scaleY(0); transform-origin: bottom; }
        }

        /* Entry animations are handled by GSAP in useEffect — no CSS fill-mode hiding */

        /* ── ROOT ─────────────────────────────────── */
        .vh-root {
          position: relative;
          background: var(--bg);
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        /* ── BACKGROUNDS ─────────────────────────── */
        .vh-bg-grid {
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,.018) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.018) 1px, transparent 1px);
          background-size: 72px 72px;
          mask-image: radial-gradient(ellipse 100% 80% at 50% 0%, black 0%, transparent 100%);
          pointer-events: none;
        }
        .vh-bg-scan {
          position: absolute; inset: 0;
          background: repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,.005) 3px, rgba(255,255,255,.005) 4px);
          pointer-events: none;
        }
        .vh-bg-glow {
          position: absolute;
          top: 30%; right: 0;
          width: 50%; height: 60%;
          background: radial-gradient(ellipse 70% 70% at 80% 40%, rgba(196,150,58,.06) 0%, transparent 70%);
          pointer-events: none;
        }

        /* ── TOP STRIP ───────────────────────────── */
        .vh-strip-top {
          position: relative;
          z-index: 2;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: calc(var(--nav-h) + 20px) var(--page-px) 0;
          margin-bottom: 24px;
        }
        .vh-strip-left  { display: flex; align-items: center; gap: 14px; }
        .vh-strip-right { }
        .vh-strip-dot   { width: 3px; height: 3px; background: var(--dim); border-radius: 50%; }

        /* ── MAIN LAYOUT ─────────────────────────── */
        .vh-layout {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: 1fr 42%;
          flex: 1;
          border-top: 1px solid var(--border);
        }

        /* ── HEADLINE COL ────────────────────────── */
        .vh-col-headline {
          display: flex;
          align-items: center;
          padding: 48px var(--page-px) 32px;
          border-right: 1px solid var(--border);
        }
        .vh-headline-wrap { width: 100%; }
        .vh-line {
          display: block;
          overflow: hidden;
          line-height: 0.84;
          padding-bottom: .04em;
        }
        .vh-word {
          display: inline-block;
          font-family: var(--H);
          font-size: clamp(52px, 9.5vw, 140px);
          letter-spacing: -0.055em;
        }
        .vh-bold   { font-weight: 900; color: var(--fg); }
        .vh-thin   { font-weight: 200; color: var(--muted); }
        .vh-italic { font-weight: 900; font-style: italic; }

        /* ── IMAGE COL ───────────────────────────── */
        .vh-col-image {
          position: relative;
          overflow: hidden;
          min-height: 580px;
        }
        .vh-img-frame {
          position: absolute;
          inset: 0;
        }
        .vh-portrait {
          object-fit: cover;
          object-position: center top;
          filter: brightness(.9) contrast(1.06);
        }
        .vh-img-grad {
          position: absolute; inset: 0;
          background:
            linear-gradient(to right, rgba(5,6,9,.45) 0%, transparent 40%),
            linear-gradient(to top, rgba(5,6,9,.55) 0%, transparent 35%);
          pointer-events: none;
        }

        /* Floating chips */
        .vh-chip {
          position: absolute;
          background: rgba(5,6,9,.82);
          border: 1px solid var(--border2);
          border-radius: 10px;
          padding: 12px 16px;
          backdrop-filter: blur(14px);
          z-index: 3;
        }
        .vh-chip-tl {
          top: 24px; left: 24px;
          display: flex; flex-direction: column; gap: 6px;
        }
        .vh-chip-br {
          bottom: 28px; right: 28px;
          display: flex; align-items: center; gap: 20px;
        }
        .vh-chip-stat { text-align: center; }
        .vh-chip-n {
          display: block;
          font-family: var(--H);
          font-size: 28px;
          font-weight: 900;
          letter-spacing: -.04em;
          color: var(--gold2);
          line-height: 1.1;
        }
        .vh-chip-divider { width: 1px; height: 40px; background: var(--border2); }

        /* ── BOTTOM BAND ─────────────────────────── */
        .vh-bottom-band {
          position: relative;
          z-index: 2;
          border-top: 1px solid var(--border);
          display: grid;
          grid-template-columns: 1fr 1fr;
        }
        .vh-bottom-left {
          padding: 36px var(--page-px);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .vh-desc {
          font-size: 14px;
          color: var(--muted);
          line-height: 1.8;
          max-width: 460px;
        }
        .vh-cta { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
        .vh-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
        }
        .vh-stat {
          padding: 36px 24px;
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .vh-stat:last-child { border-right: none; }
        .vh-stat-n {
          font-family: var(--H);
          font-size: clamp(20px, 2.5vw, 34px);
          font-weight: 900;
          letter-spacing: -.04em;
          color: var(--gold2);
          line-height: 1;
        }
        .vh-stat-l {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .14em;
          text-transform: uppercase;
          color: var(--muted);
        }

        /* ── SCROLL HINT ─────────────────────────── */
        .vh-scroll-hint {
          position: absolute;
          bottom: 36px; left: var(--page-px);
          display: flex; flex-direction: column; align-items: center; gap: 10px;
          z-index: 5;
        }
        .vh-scroll-line {
          width: 1px; height: 48px;
          background: linear-gradient(to bottom, var(--border2), transparent);
          animation: scrollPulse 2s ease-in-out infinite;
        }

        /* ── RESPONSIVE ─────────────────────────── */
        @media (max-width: 1200px) {
          .vh-layout { grid-template-columns: 1fr 40%; }
          .vh-word { font-size: clamp(44px, 8vw, 110px); }
        }
        @media (max-width: 1024px) {
          .vh-layout { grid-template-columns: 1fr; }
          .vh-col-headline { border-right: none; border-bottom: 1px solid var(--border); }
          .vh-col-image { min-height: 56vw; max-height: 480px; }
          .vh-word { font-size: clamp(44px, 10.5vw, 90px); }
          .vh-bottom-band { grid-template-columns: 1fr; }
          .vh-bottom-left { border-right: none; border-bottom: 1px solid var(--border); }
          .vh-scroll-hint { display: none; }
        }
        @media (max-width: 768px) {
          .vh-col-headline { padding: 32px var(--page-px) 28px; }
          .vh-word { font-size: clamp(40px, 12vw, 80px); }
          .vh-col-image { min-height: 52vw; max-height: 380px; }
          .vh-stats { grid-template-columns: repeat(2, 1fr); }
          .vh-stat:nth-child(2) { border-right: none; }
          .vh-stat:nth-child(3) { border-top: 1px solid var(--border); }
          .vh-stat:nth-child(4) { border-top: 1px solid var(--border); border-right: none; }
        }
        @media (max-width: 480px) {
          .vh-strip-left .mono:nth-child(3),
          .vh-strip-left .vh-strip-dot:nth-child(2) { display: none; }
          .vh-word { font-size: clamp(36px, 13vw, 64px); }
          .vh-col-image { min-height: 48vw; max-height: 300px; }
          .vh-cta { flex-direction: column; align-items: flex-start; }
          .vh-chip-br { bottom: 16px; right: 16px; gap: 14px; }
          .vh-chip-tl { top: 12px; left: 12px; }
          .vh-chip-n { font-size: 20px; }
          .vh-bottom-left { padding: 28px var(--page-px); }
          .vh-stat { padding: 24px 16px; }
        }
      `}</style>
    </section>
  )
}

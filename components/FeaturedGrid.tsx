'use client'

import Link from 'next/link'
import Image from 'next/image'
import SplitWipe from './SplitWipe'
import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

interface Course {
  id: string
  slug: string
  title: string
  cat: string
  imgUrl: string | null
}

const CAT_COLORS: Record<string, string> = {
  marketing: '#E8B84B',
  funnels:   '#C4963A',
  business:  '#F5D07A',
  content:   '#D4A843',
  mindset:   '#B8863A',
}

function CourseCard({
  course,
  index,
  size = 'normal',
}: {
  course: Course
  index: number
  size?: 'large' | 'normal' | 'wide'
}) {
  const cardRef  = useRef<HTMLAnchorElement>(null)
  const [imgErr, setImgErr] = useState(false)

  useEffect(() => {
    const card = cardRef.current
    if (!card) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const delay = (index % 3) * 0.12

    // If already in viewport, animate in from-to without hiding first
    const rect = card.getBoundingClientRect()
    const inViewport = rect.top < window.innerHeight && rect.bottom > 0
    if (inViewport) {
      gsap.fromTo(card, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'power4.out', delay, clearProps: 'transform,opacity' })
      return
    }

    card.style.opacity = '0'
    card.style.transform = 'translateY(60px)'

    let revealed = false
    const reveal = () => {
      if (revealed) return
      revealed = true
      clearTimeout(failsafe)
      gsap.to(card, { y: 0, opacity: 1, duration: 1.1, ease: 'power4.out', delay, clearProps: 'transform,opacity' })
    }

    const failsafe = setTimeout(() => {
      card.style.opacity = ''
      card.style.transform = ''
    }, 2000)

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        reveal()
        obs.disconnect()
      },
      { threshold: 0.05 }
    )
    obs.observe(card)

    return () => {
      obs.disconnect()
      clearTimeout(failsafe)
    }
  }, [index])

  const accent = CAT_COLORS[course.cat] ?? 'var(--gold2)'
  const title  = course.title

  return (
    <Link
      ref={cardRef}
      href={`/courses/${course.slug}`}
      className={`fg-card fg-card--${size}`}
      style={{ '--accent': accent } as React.CSSProperties}
    >
      <SplitWipe className="fg-img-wrap" speed={1.1} delay={(index % 3) * 0.1} start="top 94%">
        {course.imgUrl && !imgErr ? (
          <Image
            src={course.imgUrl}
            alt={title}
            fill
            sizes={size === 'large' ? '(max-width:768px) 100vw, 50vw' : '(max-width:768px) 100vw, 33vw'}
            className="fg-img"
            onError={() => setImgErr(true)}
          />
        ) : (
          /* Styled placeholder when no thumbnail or image fails to load */
          <div className="fg-placeholder" style={{
            background: `linear-gradient(135deg, ${accent}22 0%, ${accent}08 40%, #0a0b0f 100%)`,
          }}>
            <div className="fg-ph-grid" />
            <span className="fg-ph-cat" style={{ color: accent, borderColor: `${accent}40` }}>
              {course.cat.toUpperCase()}
            </span>
            <span className="fg-ph-num" style={{ color: `${accent}18` }}>
              {String(index + 1).padStart(2, '0')}
            </span>
          </div>
        )}
        <div className="fg-img-overlay" />

        {/* Index label on image */}
        <span className="fg-img-num cat-num" aria-hidden>
          {String(index + 1).padStart(2, '0')}
        </span>

        {/* Category badge */}
        <span className="fg-cat-badge" style={{ background: `${accent}18`, borderColor: `${accent}30`, color: accent }}>
          {course.cat.toUpperCase()}
        </span>
      </SplitWipe>

      <div className="fg-body">
        <div className="fg-body-top">
          <h3 className="fg-title">{course.title}</h3>
        </div>
        <div className="fg-body-foot">
          <span className="fg-access cat-num">ACCESS COURSE</span>
          <span className="fg-arrow">→</span>
        </div>
      </div>

      {/* Bottom reveal line */}
      <div className="fg-line" />
    </Link>
  )
}

export default function FeaturedGrid({ courses }: { courses: Course[] }) {
  if (!courses.length) return null

  const [c0, c1, c2, c3, c4, c5, ...rest] = courses

  return (
    <section className="fg-section">
      {/* Header */}
      <div className="fg-header">
        <div className="fg-header-left">
          <span className="cat-num">ARTIFACT — SELECTED WORK</span>
          <h2 className="fg-h2">
            1,000 courses.<br />
            <em className="grad-text" style={{ fontStyle: 'normal' }}>Real results.</em>
          </h2>
        </div>
        <div className="fg-header-right">
          <p>Every course built for measurable revenue. Zero theory — only execution.</p>
          <Link href="/courses" className="btn-text" style={{ marginTop: 20, display: 'inline-flex' }}>
            VIEW ALL 1,000 COURSES →
          </Link>
        </div>
      </div>

      {/* Row 1 — 2 large cards */}
      <div className="fg-row fg-row--2col">
        {c0 && <CourseCard course={c0} index={0} size="large" />}
        {c1 && <CourseCard course={c1} index={1} size="large" />}
      </div>

      {/* Row 2 — 3 medium cards */}
      <div className="fg-row fg-row--3col">
        {c2 && <CourseCard course={c2} index={2} />}
        {c3 && <CourseCard course={c3} index={3} />}
        {c4 && <CourseCard course={c4} index={4} />}
      </div>

      {/* Row 3 — wide + normal */}
      {c5 && (
        <div className="fg-row fg-row--wide">
          <CourseCard course={c5} index={5} size="wide" />
          {rest[0] && <CourseCard course={rest[0]} index={6} />}
          {rest[1] && <CourseCard course={rest[1]} index={7} />}
        </div>
      )}

      <style>{`
        /* ── SECTION ─────────────────────── */
        .fg-section {
          background: var(--bg);
          border-top: 1px solid var(--border);
        }

        /* ── HEADER ──────────────────────── */
        .fg-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          padding: 64px var(--page-px) 48px;
          border-bottom: 1px solid var(--border);
          gap: 40px;
          flex-wrap: wrap;
        }
        .fg-h2 {
          font-family: var(--H);
          font-size: clamp(28px, 4vw, 52px);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1.0;
          margin-top: 10px;
        }
        .fg-header-right {
          max-width: 300px;
          text-align: right;
          flex-shrink: 0;
        }
        .fg-header-right p { font-size: 13px; color: var(--muted); line-height: 1.7; }

        /* ── ROWS ────────────────────────── */
        .fg-row {
          display: grid;
          gap: 1px;
          background: var(--border);
          border-top: 1px solid var(--border);
        }
        .fg-row--2col  { grid-template-columns: 1fr 1fr; }
        .fg-row--3col  { grid-template-columns: 1fr 1fr 1fr; }
        .fg-row--wide  { grid-template-columns: 2fr 1fr 1fr; }

        /* ── CARD ────────────────────────── */
        .fg-card {
          position: relative;
          display: flex;
          flex-direction: column;
          background: var(--bg);
          text-decoration: none;
          overflow: hidden;
          will-change: transform, opacity;
        }
        .fg-card:hover .fg-img { transform: scale(1.05); filter: grayscale(0%); }
        .fg-card:hover .fg-arrow { transform: translateX(4px); color: var(--accent, var(--gold2)); }
        .fg-card:hover .fg-line  { transform: scaleX(1); }

        /* ── IMAGE WRAP ──────────────────── */
        /* padding-top % is relative to width → creates reliable aspect-ratio height */
        /* Works in all browsers + flex containers, no height-collapse risk           */
        .fg-img-wrap {
          position: relative;
          width: 100%;
          flex-shrink: 0;
          height: 0;
          overflow: hidden;
          background: #0a0b0f;
        }
        .fg-card--large .fg-img-wrap  { padding-top: 133.33%; } /* 3:4 → h = w × 4/3 */
        .fg-card--normal .fg-img-wrap { padding-top: 125%; }    /* 4:5 → h = w × 5/4 */
        .fg-card--wide .fg-img-wrap   { padding-top: 80%; }     /* 5:4 → h = w × 4/5 */

        /* ── PLACEHOLDER (no thumbnail) ──── */
        .fg-placeholder {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .fg-ph-grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
          background-size: 40px 40px;
        }
        .fg-ph-cat {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-family: var(--MONO);
          font-size: clamp(11px, 1.1vw, 15px);
          letter-spacing: .22em;
          font-weight: 500;
          border: 1px solid;
          padding: 8px 18px;
          border-radius: 100px;
          white-space: nowrap;
          z-index: 2;
        }
        .fg-ph-num {
          position: absolute;
          bottom: 16px;
          right: 20px;
          font-family: var(--MONO);
          font-size: clamp(40px, 6vw, 90px);
          font-weight: 400;
          letter-spacing: -.04em;
          line-height: 1;
          z-index: 1;
          pointer-events: none;
          user-select: none;
        }
        .fg-img {
          object-fit: cover;
          transition: transform .8s cubic-bezier(.16,1,.3,1), filter .5s;
          filter: brightness(0.88) contrast(1.06);
        }
        .fg-card:hover .fg-img { transform: scale(1.05); filter: brightness(0.95) contrast(1.04); }
        .fg-img-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to top,
            rgba(5,6,9,0.78) 0%,
            rgba(5,6,9,0.18) 45%,
            transparent 100%
          );
        }

        /* ── IMAGE LABELS ────────────────── */
        .fg-img-num {
          position: absolute;
          top: 20px;
          left: 20px;
          z-index: 3;
          font-size: 10px;
          letter-spacing: .18em;
        }
        .fg-cat-badge {
          position: absolute;
          top: 16px;
          right: 16px;
          z-index: 3;
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .14em;
          text-transform: uppercase;
          padding: 4px 10px;
          border-radius: 100px;
          border: 1px solid;
        }

        /* ── CARD BODY ───────────────────── */
        .fg-body {
          padding: 20px 24px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          border-top: 1px solid var(--border);
          flex-shrink: 0;
        }
        .fg-body-top {}
        .fg-title {
          font-family: var(--H);
          font-size: clamp(13px, 1.2vw, 16px);
          font-weight: 700;
          letter-spacing: -.025em;
          line-height: 1.3;
          color: var(--fg);
        }
        .fg-body-foot {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 10px;
          border-top: 1px solid var(--border);
        }
        .fg-access {
          font-size: 9px;
          letter-spacing: .16em;
          color: var(--accent, var(--gold2));
        }
        .fg-arrow {
          font-size: 14px;
          color: var(--muted);
          transition: transform .2s, color .2s;
        }

        /* ── BOTTOM REVEAL LINE ──────────── */
        .fg-line {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, var(--accent, var(--gold)), var(--gold2));
          transform: scaleX(0);
          transform-origin: left;
          transition: transform .45s cubic-bezier(.16,1,.3,1);
        }

        /* ── RESPONSIVE ──────────────────── */
        @media (max-width: 1024px) {
          .fg-row--wide  { grid-template-columns: 1fr 1fr; }
          .fg-row--wide .fg-card--wide { display: none; }
        }
        @media (max-width: 768px) {
          .fg-header { flex-direction: column; align-items: flex-start; gap: 16px; padding: 40px var(--page-px) 32px; }
          .fg-header-right { text-align: left; max-width: 100%; }
          .fg-h2 { font-size: clamp(24px, 7vw, 40px); }
          .fg-row--2col  { grid-template-columns: 1fr; }
          .fg-row--3col  { grid-template-columns: 1fr 1fr; }
          .fg-row--wide  { grid-template-columns: 1fr 1fr; }
          .fg-row--wide .fg-card--wide { display: none; }
          /* Shorter image ratio on mobile — prevent cards from being screen-tall */
          .fg-card--large .fg-img-wrap  { padding-top: 75%; } /* 4:3 → h = w × 3/4 */
          .fg-card--normal .fg-img-wrap { padding-top: 75%; }
          .fg-card--wide .fg-img-wrap   { padding-top: 75%; }
        }
        @media (max-width: 480px) {
          .fg-row--3col { grid-template-columns: 1fr; }
          .fg-row--wide { grid-template-columns: 1fr; }
          .fg-card--large .fg-img-wrap  { padding-top: 56.25%; } /* 16:9 */
          .fg-card--normal .fg-img-wrap { padding-top: 56.25%; }
          .fg-body { padding: 14px 16px; }
          .fg-title { font-size: 14px; }
        }
      `}</style>
    </section>
  )
}

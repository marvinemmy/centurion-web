'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Image from 'next/image'
import Link from 'next/link'

gsap.registerPlugin(ScrollTrigger)

interface Course {
  id: number
  slug: string
  title: { rendered: string }
  cat: string
  imgUrl: string
}

export default function HorizontalCourses({ courses }: { courses: Course[] }) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const trackRef   = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const track   = trackRef.current
    if (!section || !track) return

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      mm.add('(min-width: 768px)', () => {
        const totalScroll = track.scrollWidth - window.innerWidth

        gsap.to(track, {
          x: -totalScroll,
          ease: 'none',
          scrollTrigger: {
            id: 'hscroll',
            trigger: section,
            start: 'top top',
            end: () => `+=${totalScroll + 200}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.8,
            anticipatePin: 1,
          },
        })
      })
    }, section)

    return () => ctx.revert()
  }, [])

  const catColors: Record<string, string> = {
    marketing: '#E8B84B',
    funnels:   '#C4963A',
    business:  '#F5D07A',
    content:   '#D4A843',
    mindset:   '#B8863A',
  }

  return (
    <div ref={sectionRef} className="hc-section">
      {/* Header — outside the scroll track, stays static */}
      <div className="hc-header">
        <div className="hc-hd-left">
          <span className="cat-num">ARTIFACT — SELECTED WORK</span>
          <h2 className="hc-hd-title">
            1,000 courses.<br />
            <em className="grad-text" style={{ fontStyle: 'normal' }}>Real results.</em>
          </h2>
        </div>
        <div className="hc-hd-right">
          <p>Drag or scroll to explore. Every course built for measurable revenue.</p>
          <Link href="/courses" className="btn-text" style={{ marginTop: 20, display: 'inline-flex' }}>
            VIEW ALL 1,000 COURSES →
          </Link>
        </div>
      </div>

      {/* Scrolling track */}
      <div className="hc-viewport">
        <div ref={trackRef} className="hc-track">
          {courses.map((course, i) => (
            <Link
              key={course.id}
              href={`/courses/${course.slug}`}
              className="hc-card"
              style={{ '--accent': catColors[course.cat] ?? 'var(--gold2)' } as React.CSSProperties}
            >
              <div className="hc-card-inner">
                <div className="hc-img-wrap">
                  <Image
                    src={course.imgUrl}
                    alt={course.title.rendered.replace(/<[^>]+>/g, '')}
                    fill
                    sizes="480px"
                    className="hc-img"
                  />
                  <div className="hc-overlay" />
                </div>

                <div className="hc-card-body">
                  <div className="hc-card-top">
                    <span className="cat-num" style={{ color: 'var(--accent)' }}>
                      {course.cat.toUpperCase()} — {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="hc-stars">★★★★★</span>
                  </div>
                  <h3
                    className="hc-course-title"
                    dangerouslySetInnerHTML={{ __html: course.title.rendered }}
                  />
                  <div className="hc-card-footer">
                    <span className="hc-access">ACCESS COURSE</span>
                    <span className="hc-arrow-icon">→</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}

          {/* End card */}
          <div className="hc-end-card">
            <span className="cat-num" style={{ marginBottom: 24, display: 'block' }}>001 → 1000</span>
            <p>Explore the full catalogue — every skill you need to build a profitable business.</p>
            <Link href="/courses" className="btn-gold" style={{ marginTop: 32, fontSize: 13 }}>
              Browse all courses →
            </Link>
          </div>
        </div>
      </div>

      {/* Progress indicator */}
      <div className="hc-progress">
        <div className="hc-progress-bar" id="hc-bar" />
      </div>

      <style>{`
        .hc-section {
          height: 100vh;
          background: var(--bg);
          display: flex;
          flex-direction: column;
          border-top: 1px solid var(--border);
          overflow: hidden;
        }

        /* Header */
        .hc-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          padding: 48px var(--page-px) 32px;
          flex-shrink: 0;
          border-bottom: 1px solid var(--border);
        }
        .hc-hd-left {}
        .hc-hd-title {
          font-family: var(--H);
          font-size: clamp(28px, 4vw, 52px);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1.0;
          margin-top: 10px;
        }
        .hc-hd-right {
          max-width: 320px;
          text-align: right;
        }
        .hc-hd-right p { font-size: 13px; color: var(--muted); line-height: 1.7; }

        /* Scroll area */
        .hc-viewport {
          flex: 1;
          overflow: hidden;
          display: flex;
          align-items: center;
        }
        .hc-track {
          display: flex;
          align-items: stretch;
          gap: 2px;
          padding: 0 var(--page-px);
          will-change: transform;
          height: 100%;
        }

        /* Cards */
        .hc-card {
          flex-shrink: 0;
          width: clamp(280px, 30vw, 400px);
          height: 100%;
          text-decoration: none;
          display: flex;
          flex-direction: column;
          will-change: transform, opacity;
        }
        .hc-card-inner {
          height: 100%;
          display: flex;
          flex-direction: column;
          background: var(--bg1);
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
          transition: border-color .3s;
        }
        .hc-card:hover .hc-card-inner { border-color: rgba(196,150,58,.3); }
        .hc-img-wrap {
          position: relative;
          flex: 1;
          overflow: hidden;
          min-height: 200px;
        }
        .hc-img {
          object-fit: cover;
          transition: transform .8s cubic-bezier(.16,1,.3,1), filter .5s;
          filter: grayscale(20%);
        }
        .hc-card:hover .hc-img { transform: scale(1.06); filter: grayscale(0%); }
        .hc-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(5,6,9,.85) 0%, rgba(5,6,9,.1) 55%, transparent 100%);
        }

        /* Card content */
        .hc-card-body {
          padding: 22px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
          border-top: 1px solid var(--border);
        }
        .hc-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .hc-stars { font-size: 10px; color: var(--gold); letter-spacing: 2px; }
        .hc-course-title {
          font-family: var(--H);
          font-size: 15px;
          font-weight: 700;
          letter-spacing: -.025em;
          line-height: 1.3;
          color: var(--fg);
        }
        .hc-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 10px;
          border-top: 1px solid var(--border);
        }
        .hc-access {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .16em;
          color: var(--accent);
        }
        .hc-arrow-icon {
          font-size: 14px;
          color: var(--muted);
          transition: transform .2s, color .2s;
        }
        .hc-card:hover .hc-arrow-icon { transform: translateX(4px); color: var(--gold2); }

        /* End card */
        .hc-end-card {
          flex-shrink: 0;
          width: clamp(260px, 26vw, 360px);
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 0 32px;
        }
        .hc-end-card p { font-size: 14px; color: var(--muted); line-height: 1.75; }

        /* Progress bar */
        .hc-progress {
          height: 1px;
          background: var(--border);
          flex-shrink: 0;
        }
        .hc-progress-bar {
          height: 100%;
          background: var(--gold);
          width: 0%;
          transition: width .05s linear;
        }

        /* Mobile fallback — regular vertical scroll */
        @media (max-width: 767px) {
          .hc-section { height: auto; overflow: visible; }
          .hc-header { flex-direction: column; align-items: flex-start; gap: 20px; }
          .hc-hd-right { text-align: left; max-width: 100%; }
          .hc-viewport { overflow-x: auto; overflow-y: hidden; height: 480px; }
          .hc-track { padding: 16px 18px; align-items: stretch; }
          .hc-card { width: 72vw; height: 100%; }
        }
      `}</style>
    </div>
  )
}

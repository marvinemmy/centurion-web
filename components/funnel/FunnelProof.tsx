'use client'

import { useEffect, useRef } from 'react'
import type { SiteStats } from '@/lib/site-stats'

interface Props { stats: SiteStats }

const TESTIMONIALS = [
  { q: 'In 3 months I quit my job. I generated $11,000 applying exactly what Marcus teaches in the funnel module.', n: 'Jordan M.', role: 'Ex-employee → Entrepreneur', badge: '+$11k/mo', init: 'JM' },
  { q: 'My Instagram went from 200 to 18,000 followers organically in 6 weeks. Revenue: ×4.', n: 'Sarah A.', role: 'Wellness coach', badge: '×90 audience', init: 'SA' },
  { q: 'I tried 4 other courses before. None came close. ROI in less than 2 weeks.', n: 'Kevin T.', role: 'E-commerce', badge: '4×ROI', init: 'KT' },
  { q: 'Revenue ×3 in 4 months. The mindset module literally changed my life.', n: 'Marie P.', role: 'Freelance consultant', badge: '×3 revenue', init: 'MP' },
  { q: 'I reduced my CPL from $18 to $3.40 while doubling my lead volume.', n: 'Romain D.', role: 'Media buyer', badge: 'CPL -81%', init: 'RD' },
  { q: 'ROI over the last 12 months is 847%. Best investment of my career.', n: 'Aïcha N.', role: 'Digital agency', badge: '×8.5 ROI', init: 'AN' },
]

export default function FunnelProof({ stats }: Props) {
  const rowRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('fpr-visible')
        })
      },
      { threshold: 0.08 }
    )
    rowRefs.current.forEach(el => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <section className="fpr-section">
      <div className="fpr-eyebrow">
        <span className="fpr-eyebrow-txt">RESULTS</span>
        <div className="fpr-eyebrow-line" />
        <span className="fpr-eyebrow-sub">Real entrepreneurs. Real numbers.</span>
      </div>

      <div className="fpr-head">
        <div>
          <h2 className="fpr-h2">
            They stopped waiting.<br />
            <em className="grad-text" style={{ fontStyle: 'normal' }}>So did we.</em>
          </h2>
        </div>
        <div className="fpr-stats">
          {[
            { n: `${Math.round(stats.studentCount / 1000)}K+`, l: 'Entrepreneurs trained' },
            { n: `${stats.rating}/5`,                           l: 'Average rating' },
            { n: '96%',                                         l: 'Satisfaction rate' },
          ].map((s, i) => (
            <div key={i} className="fpr-stat">
              <span className="fpr-stat-n grad-text">{s.n}</span>
              <span className="fpr-stat-l">{s.l}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="fpr-testimonials">
        {TESTIMONIALS.map((t, i) => (
          <div
            key={i}
            className="fpr-row fpr-anim"
            ref={el => { rowRefs.current[i] = el }}
            style={{ transitionDelay: `${(i % 3) * 0.06}s` }}
          >
            <span className="fpr-idx">0{i + 1}</span>
            <div className="fpr-avatar">{t.init}</div>
            <div className="fpr-info">
              <span className="fpr-name">{t.n}</span>
              <span className="fpr-role">{t.role}</span>
            </div>
            <p className="fpr-quote">&ldquo;{t.q}&rdquo;</p>
            <span className="fpr-badge">{t.badge}</span>
          </div>
        ))}
      </div>

      <style>{`
        .fpr-section {
          border-top: 1px solid var(--border);
          background: var(--bg);
        }
        .fpr-eyebrow {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 40px var(--page-px);
          border-bottom: 1px solid var(--border);
        }
        .fpr-eyebrow-txt {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .18em;
          text-transform: uppercase;
          color: var(--gold2);
          white-space: nowrap;
        }
        .fpr-eyebrow-line { flex: 1; height: 1px; background: var(--border); }
        .fpr-eyebrow-sub {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--muted);
          white-space: nowrap;
        }
        .fpr-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 40px;
          padding: 64px var(--page-px) 52px;
          border-bottom: 1px solid var(--border);
          flex-wrap: wrap;
        }
        .fpr-h2 {
          font-family: var(--H);
          font-size: clamp(36px, 5vw, 68px);
          font-weight: 900;
          letter-spacing: -0.052em;
          line-height: 0.92;
        }
        .fpr-stats {
          display: flex;
          gap: 48px;
          flex-wrap: wrap;
          flex-shrink: 0;
        }
        .fpr-stat { display: flex; flex-direction: column; gap: 6px; }
        .fpr-stat-n {
          font-family: var(--H);
          font-size: clamp(28px, 3.5vw, 48px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 1;
        }
        .fpr-stat-l {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: var(--muted);
        }

        /* testimonial rows */
        .fpr-testimonials { }
        .fpr-row {
          display: grid;
          grid-template-columns: 56px 48px 180px 1fr auto;
          align-items: center;
          gap: 32px;
          padding: 28px var(--page-px);
          border-bottom: 1px solid var(--border);
          transition: background .25s;
        }
        .fpr-row:hover { background: var(--glass); }
        .fpr-idx {
          font-family: var(--MONO);
          font-size: clamp(24px, 3vw, 40px);
          font-weight: 400;
          color: var(--border2);
          letter-spacing: -.04em;
          line-height: 1;
        }
        .fpr-avatar {
          width: 44px; height: 44px;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(196,150,58,.22), rgba(232,184,75,.06));
          border: 1px solid rgba(196,150,58,.22);
          display: flex; align-items: center; justify-content: center;
          font-family: var(--H); font-weight: 800; font-size: 12px; color: var(--gold2);
          flex-shrink: 0;
        }
        .fpr-info { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
        .fpr-name { font-family: var(--H); font-weight: 700; font-size: 14px; letter-spacing: -.01em; }
        .fpr-role {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--muted);
          text-transform: uppercase;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .fpr-quote {
          font-size: 13px;
          color: var(--fg2);
          font-style: italic;
          line-height: 1.5;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          opacity: .8;
        }
        .fpr-badge {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--gold2);
          background: rgba(196,150,58,.08);
          border: 1px solid rgba(196,150,58,.2);
          padding: 5px 14px;
          border-radius: 100px;
          white-space: nowrap;
          text-transform: uppercase;
          flex-shrink: 0;
        }

        /* animation */
        .fpr-anim {
          opacity: 0;
          transform: translateX(-12px);
          transition: opacity .6s cubic-bezier(.16,1,.3,1), transform .6s cubic-bezier(.16,1,.3,1), background .25s;
        }
        .fpr-visible { opacity: 1; transform: none; }

        @media (max-width: 1100px) {
          .fpr-row { grid-template-columns: 44px 44px 160px 1fr auto; gap: 20px; }
        }
        @media (max-width: 900px) {
          .fpr-row { grid-template-columns: 44px 44px 1fr auto; gap: 16px; }
          .fpr-info { display: none; }
          .fpr-head { padding: 48px var(--page-px) 44px; }
        }
        @media (max-width: 700px) {
          .fpr-quote { display: none; }
          .fpr-row { grid-template-columns: 44px 44px 1fr auto; }
          .fpr-info { display: flex; }
          .fpr-stats { gap: 28px; }
        }
        @media (max-width: 480px) {
          .fpr-row { grid-template-columns: 44px 1fr auto; gap: 12px; }
          .fpr-idx { display: none; }
          .fpr-eyebrow { padding: 28px var(--page-px); }
          .fpr-eyebrow-sub { display: none; }
        }
      `}</style>
    </section>
  )
}

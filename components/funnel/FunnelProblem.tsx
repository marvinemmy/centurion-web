'use client'

import { useEffect, useRef } from 'react'

const PAINS = [
  {
    n: '01',
    title: 'Too much theory, zero results.',
    desc: 'You\'ve consumed hundreds of hours of content. Podcasts. YouTube. Threads. But your revenue hasn\'t moved. The problem isn\'t more information — it\'s a lack of a system.',
    tag: 'THE TRAP',
  },
  {
    n: '02',
    title: 'Coaching costs $3,000/month.',
    desc: 'The knowledge that builds 7-figure businesses is locked behind expensive masterminds and exclusive communities. Most people never access it. That\'s the real unfair advantage.',
    tag: 'THE BARRIER',
  },
  {
    n: '03',
    title: 'Scattered resources. No structure.',
    desc: 'Marketing here. Mindset there. Funnels somewhere else. You\'re piecing together a strategy from 15 different sources with no coherent path from where you are to where you want to be.',
    tag: 'THE CHAOS',
  },
]

export default function FunnelProblem() {
  const sectionRef = useRef<HTMLElement>(null)
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('fp-visible')
          }
        })
      },
      { threshold: 0.12 }
    )
    itemRefs.current.forEach(el => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <section className="fp-section" ref={sectionRef}>
      <div className="fp-eyebrow">
        <span className="fp-eyebrow-txt">THE PROBLEM</span>
        <div className="fp-eyebrow-line" />
        <span className="fp-eyebrow-sub">Why most entrepreneurs stay stuck</span>
      </div>

      <div className="fp-headline-row">
        <h2 className="fp-h2">
          You already know<br />
          what to do.
        </h2>
        <p className="fp-h2-sub">
          The problem isn&rsquo;t knowledge. It&rsquo;s execution without a proven system.
          Most courses give you information. Marcus Vance gives you a machine.
        </p>
      </div>

      <div className="fp-grid">
        {PAINS.map((p, i) => (
          <div
            key={i}
            className="fp-card fp-anim"
            ref={el => { itemRefs.current[i] = el }}
            style={{ transitionDelay: `${i * 0.1}s` }}
          >
            <div className="fp-card-top">
              <span className="fp-card-n">{p.n}</span>
              <span className="fp-card-tag">{p.tag}</span>
            </div>
            <h3 className="fp-card-title">{p.title}</h3>
            <p className="fp-card-desc">{p.desc}</p>
            <div className="fp-card-bar" />
          </div>
        ))}
      </div>

      <style>{`
        .fp-section {
          border-top: 1px solid var(--border);
          background: var(--bg1);
        }
        .fp-eyebrow {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 40px var(--page-px);
          border-bottom: 1px solid var(--border);
        }
        .fp-eyebrow-txt {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .18em;
          text-transform: uppercase;
          color: var(--gold2);
          white-space: nowrap;
        }
        .fp-eyebrow-line { flex: 1; height: 1px; background: var(--border); }
        .fp-eyebrow-sub {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--muted);
          white-space: nowrap;
        }

        .fp-headline-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 60px;
          align-items: center;
          padding: 72px var(--page-px) 56px;
          border-bottom: 1px solid var(--border);
        }
        .fp-h2 {
          font-family: var(--H);
          font-size: clamp(36px, 5vw, 72px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.9;
          color: var(--fg);
        }
        .fp-h2-sub {
          font-size: 15px;
          color: var(--muted);
          line-height: 1.82;
          max-width: 500px;
        }

        .fp-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          border-left: 1px solid var(--border);
        }
        .fp-card {
          padding: 48px 40px 52px;
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 20px;
          position: relative;
          overflow: hidden;
          transition: background .3s;
        }
        .fp-card:hover { background: var(--bg2); }
        .fp-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .fp-card-n {
          font-family: var(--MONO);
          font-size: clamp(44px, 5vw, 72px);
          font-weight: 400;
          color: var(--border2);
          letter-spacing: -.04em;
          line-height: 1;
        }
        .fp-card-tag {
          font-family: var(--MONO);
          font-size: 8px;
          letter-spacing: .14em;
          text-transform: uppercase;
          color: var(--gold2);
          background: rgba(196,150,58,.08);
          border: 1px solid rgba(196,150,58,.2);
          padding: 5px 12px;
          border-radius: 100px;
          white-space: nowrap;
        }
        .fp-card-title {
          font-family: var(--H);
          font-size: clamp(18px, 2vw, 28px);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1.1;
          color: var(--fg);
        }
        .fp-card-desc {
          font-size: 13px;
          color: var(--muted);
          line-height: 1.85;
          flex: 1;
        }
        .fp-card-bar {
          position: absolute;
          left: 0; top: 0; bottom: 0;
          width: 3px;
          background: linear-gradient(to bottom, var(--gold), transparent);
          opacity: 0;
          transition: opacity .3s;
        }
        .fp-card:hover .fp-card-bar { opacity: 1; }

        /* entry animation */
        .fp-anim {
          opacity: 0;
          transform: translateY(28px);
          transition: opacity .7s cubic-bezier(.16,1,.3,1), transform .7s cubic-bezier(.16,1,.3,1);
        }
        .fp-visible { opacity: 1; transform: none; }

        @media (max-width: 1100px) {
          .fp-grid { grid-template-columns: 1fr 1fr; border-top: 1px solid var(--border); }
          .fp-card:nth-child(2) { border-right: none; }
          .fp-card:nth-child(3) { border-top: 1px solid var(--border); grid-column: span 2; }
        }
        @media (max-width: 900px) {
          .fp-headline-row { grid-template-columns: 1fr; gap: 24px; padding: 56px var(--page-px) 44px; }
        }
        @media (max-width: 700px) {
          .fp-grid { grid-template-columns: 1fr; }
          .fp-card:nth-child(2) { border-right: 1px solid var(--border); }
          .fp-card:nth-child(3) { grid-column: span 1; border-top: 1px solid var(--border); }
          .fp-card { padding: 36px 28px 40px; }
        }
        @media (max-width: 480px) {
          .fp-headline-row { padding: 40px var(--page-px) 36px; }
          .fp-eyebrow { padding: 28px var(--page-px); }
          .fp-eyebrow-sub { display: none; }
        }
      `}</style>
    </section>
  )
}

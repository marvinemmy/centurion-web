'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'

interface Props { apkUrl: string }

const BENEFITS = [
  {
    n: '01',
    title: 'Revenue-proven strategies.',
    desc: '877 courses built on what actually generates income — not theory. From your first funnel to scaling to 7 figures, every module is actionable from day one.',
    result: '+$11k/month average reported by graduates',
    imgSrc: '/images/funnel/benefit-courses.jpg',
    tag: 'COURSES',
    icon: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>`,
  },
  {
    n: '02',
    title: 'Expert insight in 20 minutes.',
    desc: 'Exclusive podcast series on marketing, business, mindset and more. Expert guests, zero fluff. Learn while you commute. Progress while others scroll.',
    result: '100+ episodes, new content weekly',
    imgSrc: '/images/funnel/benefit-podcasts.jpg',
    tag: 'PODCASTS',
    icon: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  },
  {
    n: '03',
    title: 'AI coaching that knows your goals.',
    desc: '30+ AI agents running in the background — curating your learning path, answering your questions, and adapting the experience to your specific business stage.',
    result: 'Personalized learning for 12,400+ members',
    imgSrc: '/images/funnel/benefit-ai.jpg',
    tag: 'AI COACHING',
    icon: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/><path d="M8 12h8"/></svg>`,
  },
  {
    n: '04',
    title: 'Learn anywhere. Even offline.',
    desc: 'Download courses and episodes before your flight. No Wi-Fi, no problem. Your progress syncs automatically when you reconnect.',
    result: 'Zero interruptions. Maximum retention.',
    imgSrc: '/images/funnel/benefit-offline.jpg',
    tag: 'OFFLINE MODE',
    icon: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 22c1.1 0 2-.9 2-2H10c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>`,
  },
  {
    n: '05',
    title: 'Access that compounds over time.',
    desc: 'The P2P network model means the more you contribute, the more you unlock. Operate nodes, earn credits, access premium content — your learning generates real value.',
    result: 'Earn full access in 6,570 hours of contribution',
    imgSrc: '/images/funnel/benefit-network.jpg',
    tag: 'P2P NETWORK',
    icon: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/><path d="M12 8v6M12 14l-7 5M12 14l7 5"/></svg>`,
  },
]

export default function FunnelBenefits({ apkUrl }: Props) {
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('fb-visible')
        })
      },
      { threshold: 0.1 }
    )
    itemRefs.current.forEach(el => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <section className="fb-section">
      {/* eyebrow */}
      <div className="fb-eyebrow">
        <span className="fb-eyebrow-txt">THE SOLUTION</span>
        <div className="fb-eyebrow-line" />
        <span className="fb-eyebrow-sub">5 reasons this app changes everything</span>
      </div>

      {/* headline */}
      <div className="fb-head">
        <h2 className="fb-h2">
          Everything you need<br />
          <em className="grad-text" style={{ fontStyle: 'normal' }}>in one app.</em>
        </h2>
        <a href={apkUrl} className="fb-head-cta" download>
          Download Free →
        </a>
      </div>

      {/* benefit list */}
      <div className="fb-list">
        {BENEFITS.map((b, i) => (
          <div
            key={i}
            className={`fb-item fb-anim fb-item-${i % 2 === 0 ? 'even' : 'odd'}`}
            ref={el => { itemRefs.current[i] = el }}
            style={{ transitionDelay: `${(i % 2) * 0.1}s` }}
          >
            {/* text side */}
            <div className="fb-text">
              <div className="fb-text-top">
                <span className="fb-n">{b.n}</span>
                <span className="fb-tag">{b.tag}</span>
              </div>
              <div className="fb-icon" dangerouslySetInnerHTML={{ __html: b.icon }} />
              <h3 className="fb-title">{b.title}</h3>
              <p className="fb-desc">{b.desc}</p>
              <div className="fb-result">
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                  <circle cx="6" cy="6" r="5.5" stroke="var(--gold2)" strokeWidth="1"/>
                  <polyline points="3.5,6 5.2,7.8 8.5,4.5" stroke="var(--gold2)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                </svg>
                <span>{b.result}</span>
              </div>
            </div>

            {/* visual side */}
            <div className="fb-visual">
              <BenefitVisual src={b.imgSrc} tag={b.tag} n={b.n} idx={i} />
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .fb-section {
          border-top: 1px solid var(--border);
          background: var(--bg);
        }
        .fb-eyebrow {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 40px var(--page-px);
          border-bottom: 1px solid var(--border);
        }
        .fb-eyebrow-txt {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .18em;
          text-transform: uppercase;
          color: var(--gold2);
          white-space: nowrap;
        }
        .fb-eyebrow-line { flex: 1; height: 1px; background: var(--border); }
        .fb-eyebrow-sub {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--muted);
          white-space: nowrap;
        }
        .fb-head {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 32px;
          padding: 64px var(--page-px) 56px;
          border-bottom: 1px solid var(--border);
          flex-wrap: wrap;
        }
        .fb-h2 {
          font-family: var(--H);
          font-size: clamp(36px, 5.5vw, 80px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.9;
        }
        .fb-head-cta {
          font-family: var(--MONO);
          font-size: 11px;
          letter-spacing: .14em;
          text-transform: uppercase;
          color: var(--gold2);
          text-decoration: none;
          border-bottom: 1px solid rgba(196,150,58,.35);
          padding-bottom: 3px;
          transition: color .2s, border-color .2s;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .fb-head-cta:hover { color: var(--gold3); border-color: var(--gold3); }

        /* benefit rows */
        .fb-list { }
        .fb-item {
          display: grid;
          grid-template-columns: 1fr 1fr;
          min-height: 480px;
          border-bottom: 1px solid var(--border);
        }
        .fb-item-odd .fb-text  { order: 2; border-left: 1px solid var(--border); }
        .fb-item-odd .fb-visual { order: 1; }

        .fb-text {
          padding: 56px 52px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 20px;
          border-right: 1px solid var(--border);
        }
        .fb-item-odd .fb-text { border-right: none; }

        .fb-text-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .fb-n {
          font-family: var(--MONO);
          font-size: clamp(40px, 5vw, 68px);
          font-weight: 400;
          color: var(--border2);
          letter-spacing: -.04em;
          line-height: 1;
        }
        .fb-tag {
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
        .fb-icon {
          color: var(--gold2);
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(196,150,58,.08);
          border: 1px solid rgba(196,150,58,.15);
          border-radius: 10px;
        }
        .fb-title {
          font-family: var(--H);
          font-size: clamp(22px, 2.5vw, 36px);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1.1;
        }
        .fb-desc {
          font-size: 14px;
          color: var(--muted);
          line-height: 1.85;
          max-width: 480px;
        }
        .fb-result {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .08em;
          color: var(--gold2);
          border-top: 1px solid var(--border);
          padding-top: 20px;
          margin-top: 4px;
        }

        /* visual */
        .fb-visual {
          position: relative;
          overflow: hidden;
          background: var(--bg1);
        }

        /* animation */
        .fb-anim {
          opacity: 0;
          transform: translateY(32px);
          transition: opacity .8s cubic-bezier(.16,1,.3,1), transform .8s cubic-bezier(.16,1,.3,1);
        }
        .fb-visible { opacity: 1; transform: none; }

        @media (max-width: 1000px) {
          .fb-item { grid-template-columns: 1fr; min-height: auto; }
          .fb-item-odd .fb-text  { order: 1; border-left: none; border-right: 1px solid var(--border); }
          .fb-item-odd .fb-visual { order: 2; }
          .fb-visual { min-height: 48vw; }
          .fb-text { padding: 44px var(--page-px); }
          .fb-item-odd .fb-text { border-right: none; }
        }
        @media (max-width: 640px) {
          .fb-visual { min-height: 55vw; }
          .fb-text { padding: 36px var(--page-px); gap: 16px; }
          .fb-head { padding: 48px var(--page-px) 44px; }
          .fb-eyebrow { padding: 28px var(--page-px); }
          .fb-eyebrow-sub { display: none; }
        }
      `}</style>
    </section>
  )
}

const BV_PATTERNS = [
  // courses: stacked layers / knowledge
  `<svg width="100%" height="100%" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bg0" cx="50%" cy="50%" r="70%"><stop offset="0%" stop-color="#1a1208"/><stop offset="100%" stop-color="#0A0A0A"/></radialGradient>
      <linearGradient id="g0" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#C4963A" stop-opacity=".9"/><stop offset="100%" stop-color="#E0B86A" stop-opacity=".4"/></linearGradient>
    </defs>
    <rect width="400" height="400" fill="url(#bg0)"/>
    <g opacity=".08"><line x1="0" y1="50" x2="400" y2="50" stroke="#E0B86A" stroke-width="1"/><line x1="0" y1="100" x2="400" y2="100" stroke="#E0B86A" stroke-width="1"/><line x1="0" y1="150" x2="400" y2="150" stroke="#E0B86A" stroke-width="1"/><line x1="0" y1="200" x2="400" y2="200" stroke="#E0B86A" stroke-width="1"/><line x1="0" y1="250" x2="400" y2="250" stroke="#E0B86A" stroke-width="1"/><line x1="0" y1="300" x2="400" y2="300" stroke="#E0B86A" stroke-width="1"/><line x1="0" y1="350" x2="400" y2="350" stroke="#E0B86A" stroke-width="1"/></g>
    <rect x="80" y="120" width="240" height="8" rx="4" fill="url(#g0)" opacity=".7"/>
    <rect x="80" y="144" width="180" height="8" rx="4" fill="url(#g0)" opacity=".5"/>
    <rect x="80" y="168" width="200" height="8" rx="4" fill="url(#g0)" opacity=".4"/>
    <rect x="80" y="200" width="240" height="8" rx="4" fill="url(#g0)" opacity=".6"/>
    <rect x="80" y="224" width="160" height="8" rx="4" fill="url(#g0)" opacity=".4"/>
    <rect x="80" y="248" width="220" height="8" rx="4" fill="url(#g0)" opacity=".5"/>
    <circle cx="200" cy="200" r="140" fill="none" stroke="#C4963A" stroke-width="1" opacity=".1"/>
    <circle cx="200" cy="200" r="100" fill="none" stroke="#C4963A" stroke-width="1" opacity=".07"/>
    <radialGradient id="glow0" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#C4963A" stop-opacity=".15"/><stop offset="100%" stop-color="#C4963A" stop-opacity="0"/></radialGradient>
    <ellipse cx="200" cy="200" rx="160" ry="160" fill="url(#glow0)"/>
  </svg>`,
  // podcasts: sound waves
  `<svg width="100%" height="100%" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bg1" cx="50%" cy="50%" r="70%"><stop offset="0%" stop-color="#0e1108"/><stop offset="100%" stop-color="#0A0A0A"/></radialGradient>
    </defs>
    <rect width="400" height="400" fill="url(#bg1)"/>
    <g stroke="#E0B86A" stroke-linecap="round" fill="none">
      <line x1="200" y1="160" x2="200" y2="240" stroke-width="3" opacity=".9"/>
      <line x1="180" y1="150" x2="180" y2="250" stroke-width="2.5" opacity=".75"/>
      <line x1="220" y1="150" x2="220" y2="250" stroke-width="2.5" opacity=".75"/>
      <line x1="160" y1="165" x2="160" y2="235" stroke-width="2" opacity=".55"/>
      <line x1="240" y1="165" x2="240" y2="235" stroke-width="2" opacity=".55"/>
      <line x1="140" y1="175" x2="140" y2="225" stroke-width="1.5" opacity=".38"/>
      <line x1="260" y1="175" x2="260" y2="225" stroke-width="1.5" opacity=".38"/>
      <line x1="120" y1="185" x2="120" y2="215" stroke-width="1" opacity=".22"/>
      <line x1="280" y1="185" x2="280" y2="215" stroke-width="1" opacity=".22"/>
    </g>
    <circle cx="200" cy="200" r="130" fill="none" stroke="#C4963A" stroke-width="1" opacity=".1"/>
    <radialGradient id="glow1" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#C4963A" stop-opacity=".12"/><stop offset="100%" stop-color="#C4963A" stop-opacity="0"/></radialGradient>
    <ellipse cx="200" cy="200" rx="140" ry="140" fill="url(#glow1)"/>
  </svg>`,
  // AI: neural network
  `<svg width="100%" height="100%" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bg2" cx="50%" cy="50%" r="70%"><stop offset="0%" stop-color="#0a0a14"/><stop offset="100%" stop-color="#0A0A0A"/></radialGradient>
    </defs>
    <rect width="400" height="400" fill="url(#bg2)"/>
    <g stroke="#E0B86A" stroke-width="1" opacity=".18" fill="none">
      <line x1="200" y1="200" x2="120" y2="130"/><line x1="200" y1="200" x2="280" y2="130"/>
      <line x1="200" y1="200" x2="100" y2="220"/><line x1="200" y1="200" x2="300" y2="220"/>
      <line x1="200" y1="200" x2="150" y2="290"/><line x1="200" y1="200" x2="250" y2="290"/>
      <line x1="120" y1="130" x2="80" y2="80"/><line x1="120" y1="130" x2="160" y2="80"/>
      <line x1="280" y1="130" x2="240" y2="80"/><line x1="280" y1="130" x2="320" y2="80"/>
    </g>
    <circle cx="200" cy="200" r="12" fill="#C4963A" opacity=".85"/>
    <circle cx="120" cy="130" r="7" fill="#E0B86A" opacity=".7"/>
    <circle cx="280" cy="130" r="7" fill="#E0B86A" opacity=".7"/>
    <circle cx="100" cy="220" r="7" fill="#E0B86A" opacity=".6"/>
    <circle cx="300" cy="220" r="7" fill="#E0B86A" opacity=".6"/>
    <circle cx="150" cy="290" r="7" fill="#E0B86A" opacity=".55"/>
    <circle cx="250" cy="290" r="7" fill="#E0B86A" opacity=".55"/>
    <circle cx="80" cy="80" r="5" fill="#C4963A" opacity=".4"/>
    <circle cx="160" cy="80" r="5" fill="#C4963A" opacity=".4"/>
    <circle cx="240" cy="80" r="5" fill="#C4963A" opacity=".4"/>
    <circle cx="320" cy="80" r="5" fill="#C4963A" opacity=".4"/>
    <radialGradient id="glow2" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#3A5AC4" stop-opacity=".08"/><stop offset="100%" stop-color="#C4963A" stop-opacity=".06"/></radialGradient>
    <ellipse cx="200" cy="200" rx="180" ry="180" fill="url(#glow2)"/>
  </svg>`,
  // offline: download / signal
  `<svg width="100%" height="100%" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bg3" cx="50%" cy="50%" r="70%"><stop offset="0%" stop-color="#0e1208"/><stop offset="100%" stop-color="#0A0A0A"/></radialGradient>
      <linearGradient id="g3" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#C4963A" stop-opacity=".9"/><stop offset="100%" stop-color="#E0B86A" stop-opacity=".2"/></linearGradient>
    </defs>
    <rect width="400" height="400" fill="url(#bg3)"/>
    <rect x="170" y="120" width="4" height="120" rx="2" fill="url(#g3)" opacity=".85"/>
    <polygon points="200,270 150,210 250,210" fill="#C4963A" opacity=".9"/>
    <rect x="140" y="280" width="120" height="4" rx="2" fill="#E0B86A" opacity=".6"/>
    <g stroke="#E0B86A" fill="none" opacity=".15">
      <path d="M200 180 m-60 0 a60 60 0 0 1 120 0" stroke-width="1.5"/>
      <path d="M200 180 m-95 0 a95 95 0 0 1 190 0" stroke-width="1.5"/>
      <path d="M200 180 m-130 0 a130 130 0 0 1 260 0" stroke-width="1"/>
    </g>
    <radialGradient id="glow3" cx="50%" cy="60%" r="50%"><stop offset="0%" stop-color="#C4963A" stop-opacity=".14"/><stop offset="100%" stop-color="#C4963A" stop-opacity="0"/></radialGradient>
    <ellipse cx="200" cy="240" rx="140" ry="120" fill="url(#glow3)"/>
  </svg>`,
  // network: distributed nodes
  `<svg width="100%" height="100%" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bg4" cx="50%" cy="50%" r="70%"><stop offset="0%" stop-color="#0a1208"/><stop offset="100%" stop-color="#0A0A0A"/></radialGradient>
    </defs>
    <rect width="400" height="400" fill="url(#bg4)"/>
    <g stroke="#E0B86A" stroke-width="1" opacity=".14" fill="none">
      <line x1="200" y1="200" x2="80" y2="100"/><line x1="200" y1="200" x2="320" y2="100"/>
      <line x1="200" y1="200" x2="60" y2="280"/><line x1="200" y1="200" x2="340" y2="280"/>
      <line x1="200" y1="200" x2="200" y2="340"/>
      <line x1="80" y1="100" x2="320" y2="100"/>
      <line x1="80" y1="100" x2="60" y2="280"/>
      <line x1="320" y1="100" x2="340" y2="280"/>
      <line x1="60" y1="280" x2="200" y2="340"/>
      <line x1="340" y1="280" x2="200" y2="340"/>
    </g>
    <circle cx="200" cy="200" r="14" fill="#C4963A" opacity=".9"/>
    <circle cx="80" cy="100" r="9" fill="#E0B86A" opacity=".75"/>
    <circle cx="320" cy="100" r="9" fill="#E0B86A" opacity=".75"/>
    <circle cx="60" cy="280" r="9" fill="#E0B86A" opacity=".65"/>
    <circle cx="340" cy="280" r="9" fill="#E0B86A" opacity=".65"/>
    <circle cx="200" cy="340" r="9" fill="#E0B86A" opacity=".6"/>
    <g opacity=".08"><circle cx="200" cy="200" r="80" fill="none" stroke="#C4963A" stroke-width="1"/><circle cx="200" cy="200" r="130" fill="none" stroke="#C4963A" stroke-width="1"/><circle cx="200" cy="200" r="170" fill="none" stroke="#C4963A" stroke-width="1"/></g>
    <radialGradient id="glow4" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#4AC43A" stop-opacity=".06"/><stop offset="50%" stop-color="#C4963A" stop-opacity=".1"/><stop offset="100%" stop-color="#C4963A" stop-opacity="0"/></radialGradient>
    <ellipse cx="200" cy="200" rx="180" ry="180" fill="url(#glow4)"/>
  </svg>`,
]

function BenefitVisual({ src, tag, n, idx }: { src: string; tag: string; n: string; idx: number }) {
  const svg = BV_PATTERNS[idx] ?? BV_PATTERNS[0]

  return (
    <div className="bv-root">
      {/* CSS/SVG editorial visual */}
      <div
        className="bv-svg-bg"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      {/* Try to load generated image on top if available */}
      <Image
        src={src}
        alt={tag}
        fill
        sizes="(max-width: 1000px) 100vw, 50vw"
        className="bv-img"
        onError={(e) => {
          const target = e.target as HTMLImageElement
          target.style.display = 'none'
        }}
      />
      <div className="bv-overlay" />
      <div className="bv-label">
        <span className="bv-label-n">{n}</span>
        <span className="bv-label-tag">{tag}</span>
      </div>
      <style>{`
        .bv-root { position: absolute; inset: 0; overflow: hidden; }
        .bv-svg-bg { position: absolute; inset: 0; width: 100%; height: 100%; }
        .bv-svg-bg svg { width: 100%; height: 100%; }
        .bv-img { object-fit: cover; filter: brightness(.8) contrast(1.1); }
        .bv-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(10,10,10,.22) 0%, rgba(10,10,10,.05) 100%);
          pointer-events: none;
        }
        .bv-label {
          position: absolute;
          bottom: 28px;
          right: 28px;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
        }
        .bv-label-n {
          font-family: var(--MONO);
          font-size: clamp(48px, 7vw, 88px);
          font-weight: 400;
          color: rgba(255,255,255,.05);
          letter-spacing: -.04em;
          line-height: 1;
        }
        .bv-label-tag {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .16em;
          text-transform: uppercase;
          color: var(--gold2);
          background: rgba(10,10,10,.72);
          border: 1px solid var(--border2);
          padding: 5px 12px;
          border-radius: 100px;
          backdrop-filter: blur(10px);
        }
      `}</style>
    </div>
  )
}

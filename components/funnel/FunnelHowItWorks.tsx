'use client'

import { useEffect, useRef } from 'react'

interface Props { apkUrl: string }

const STEPS = [
  {
    n: '01',
    title: 'Download the app.',
    desc: 'Tap the button, accept the APK install. 30 seconds. Free. No App Store required, no subscription, no credit card.',
    action: 'Download free →',
    detail: 'Direct APK · Android · 24 MB',
  },
  {
    n: '02',
    title: 'Create your account.',
    desc: 'Name, email, password. That\'s it. Your profile, progress, and credits sync instantly across all your devices.',
    action: null,
    detail: '30-second setup · Instant access',
  },
  {
    n: '03',
    title: 'Start learning. Today.',
    desc: 'Pick your discipline, open your first course. The system guides you from concept to implementation. Every module ends with an action you can take immediately.',
    action: null,
    detail: '877 courses ready · Offline available',
  },
]

export default function FunnelHowItWorks({ apkUrl }: Props) {
  const stepRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('fh-step-visible')
        })
      },
      { threshold: 0.15 }
    )
    stepRefs.current.forEach(el => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <section className="fhiw-section">
      <div className="fhiw-eyebrow">
        <span className="fhiw-eyebrow-txt">HOW IT WORKS</span>
        <div className="fhiw-eyebrow-line" />
        <span className="fhiw-eyebrow-sub">3 steps to change everything</span>
      </div>

      <div className="fhiw-head">
        <h2 className="fhiw-h2">
          Simple.<br />
          <em className="grad-text" style={{ fontStyle: 'normal' }}>Immediate.</em>
        </h2>
        <p className="fhiw-sub">
          You&rsquo;re one download away from everything. No complicated setup, no waiting period, no upsells before you start.
        </p>
      </div>

      <div className="fhiw-steps">
        {STEPS.map((s, i) => (
          <div
            key={i}
            className="fhiw-step fhiw-step-anim"
            ref={el => { stepRefs.current[i] = el }}
            style={{ transitionDelay: `${i * 0.12}s` }}
          >
            <div className="fhiw-step-num">{s.n}</div>
            <div className="fhiw-step-body">
              <div className="fhiw-step-connector" />
              <div className="fhiw-step-content">
                <h3 className="fhiw-step-title">{s.title}</h3>
                <p className="fhiw-step-desc">{s.desc}</p>
                {s.action && (
                  <a href={apkUrl} className="fhiw-step-cta" download>
                    {s.action}
                  </a>
                )}
                <span className="fhiw-step-detail">{s.detail}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="fhiw-cta-row">
        <a href={apkUrl} className="fhiw-btn" download>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 16l-5-5h3V4h4v7h3l-5 5zm-7 3h14v2H5v-2z"/>
          </svg>
          Download Marcus Vance — Free
        </a>
        <p className="fhiw-note">Android APK · No App Store · No credit card</p>
      </div>

      <style>{`
        .fhiw-section {
          border-top: 1px solid var(--border);
          background: var(--bg1);
        }
        .fhiw-eyebrow {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 40px var(--page-px);
          border-bottom: 1px solid var(--border);
        }
        .fhiw-eyebrow-txt {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .18em;
          text-transform: uppercase;
          color: var(--gold2);
          white-space: nowrap;
        }
        .fhiw-eyebrow-line { flex: 1; height: 1px; background: var(--border); }
        .fhiw-eyebrow-sub {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--muted);
          white-space: nowrap;
        }
        .fhiw-head {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 60px;
          align-items: center;
          padding: 72px var(--page-px) 56px;
          border-bottom: 1px solid var(--border);
        }
        .fhiw-h2 {
          font-family: var(--H);
          font-size: clamp(40px, 5.5vw, 80px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.9;
        }
        .fhiw-sub {
          font-size: 15px;
          color: var(--muted);
          line-height: 1.82;
          max-width: 480px;
        }
        .fhiw-steps {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          border-left: 1px solid var(--border);
        }
        .fhiw-step {
          border-right: 1px solid var(--border);
          padding: 52px 44px 56px;
          display: flex;
          flex-direction: column;
          gap: 28px;
          position: relative;
          transition: background .3s;
        }
        .fhiw-step:hover { background: var(--bg2); }
        .fhiw-step-num {
          font-family: var(--MONO);
          font-size: clamp(56px, 7vw, 96px);
          font-weight: 400;
          color: var(--border2);
          letter-spacing: -.04em;
          line-height: 1;
        }
        .fhiw-step-body { flex: 1; display: flex; flex-direction: column; gap: 0; }
        .fhiw-step-connector {
          width: 1px;
          height: 28px;
          background: linear-gradient(to bottom, var(--gold2), transparent);
          margin-bottom: 24px;
          opacity: .5;
        }
        .fhiw-step-content { display: flex; flex-direction: column; gap: 14px; }
        .fhiw-step-title {
          font-family: var(--H);
          font-size: clamp(20px, 2.2vw, 30px);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1.1;
        }
        .fhiw-step-desc {
          font-size: 13px;
          color: var(--muted);
          line-height: 1.85;
        }
        .fhiw-step-cta {
          display: inline-flex;
          align-items: center;
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: var(--gold2);
          text-decoration: none;
          border-bottom: 1px solid rgba(196,150,58,.3);
          padding-bottom: 3px;
          width: fit-content;
          transition: color .2s, border-color .2s;
        }
        .fhiw-step-cta:hover { color: var(--gold3); border-color: var(--gold3); }
        .fhiw-step-detail {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--muted);
          opacity: .6;
        }

        /* animation */
        .fhiw-step-anim {
          opacity: 0;
          transform: translateY(28px);
          transition: opacity .7s cubic-bezier(.16,1,.3,1), transform .7s cubic-bezier(.16,1,.3,1), background .3s;
        }
        .fh-step-visible { opacity: 1; transform: none; }

        /* CTA row */
        .fhiw-cta-row {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
          padding: 72px var(--page-px);
          border-top: 1px solid var(--border);
          text-align: center;
        }
        .fhiw-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: linear-gradient(135deg, var(--gold) 0%, var(--gold2) 100%);
          color: #000;
          font-family: var(--H);
          font-size: 15px;
          font-weight: 800;
          letter-spacing: -.02em;
          padding: 17px 40px;
          border-radius: 100px;
          text-decoration: none;
          transition: opacity .2s, transform .2s, box-shadow .2s;
        }
        .fhiw-btn:hover {
          opacity: .9;
          transform: translateY(-1px);
          box-shadow: 0 8px 32px rgba(196,150,58,.28);
        }
        .fhiw-note {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--muted);
          opacity: .6;
        }

        @media (max-width: 1100px) {
          .fhiw-steps { grid-template-columns: 1fr; border-left: none; }
          .fhiw-step { border-right: none; border-top: 1px solid var(--border); padding: 44px var(--page-px); }
          .fhiw-step:first-child { border-top: none; }
        }
        @media (max-width: 900px) {
          .fhiw-head { grid-template-columns: 1fr; gap: 24px; padding: 56px var(--page-px) 44px; }
        }
        @media (max-width: 640px) {
          .fhiw-eyebrow { padding: 28px var(--page-px); }
          .fhiw-eyebrow-sub { display: none; }
          .fhiw-cta-row { padding: 56px var(--page-px); }
          .fhiw-btn { font-size: 14px; padding: 15px 32px; }
        }
      `}</style>
    </section>
  )
}

'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'

const HIDDEN_PATHS = ['/dashboard', '/checkout', '/login', '/register', '/forgot-password']

interface Props {
  courseCount?:  number
  monthlyPrice?: number
}

export default function StickyBar({ courseCount = 75, monthlyPrice = 47 }: Props) {
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const pathname = usePathname()

  const isHidden = HIDDEN_PATHS.some(p => pathname.startsWith(p))

  useEffect(() => {
    const fn = () => setVisible(window.scrollY > 500)
    window.addEventListener('scroll', fn, { passive: true })
    fn()
    return () => window.removeEventListener('scroll', fn)
  }, [])

  if (isHidden || dismissed) return null

  return (
    <>
      <div className={`sb-bar${visible ? ' sb-visible' : ''}`} role="complementary" aria-label="Course offer">
        <div className="sb-inner">
          <div className="sb-left">
            <span className="cat-num" style={{ color: 'var(--gold)', fontSize: '9px' }}>MARCUS VANCE — 2026</span>
            <p className="sb-copy">{courseCount} courses. Real results. From ${monthlyPrice}/mo.</p>
          </div>
          <div className="sb-right">
            <Link href="/courses" className="btn-gold" style={{ fontSize: '12px', padding: '11px 26px' }}>
              Access courses →
            </Link>
            <Link href="/pricing" className="sb-pricing-link">
              View pricing
            </Link>
          </div>
          <button
            className="sb-close"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      </div>

      <style>{`
        .sb-bar {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          z-index: 9990;
          background: rgba(9,11,15,0.96);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border-top: 1px solid var(--border2);
          transform: translateY(100%);
          transition: transform .5s cubic-bezier(.16,1,.3,1);
        }
        .sb-bar.sb-visible {
          transform: translateY(0);
        }
        .sb-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 12px var(--page-px);
          display: flex;
          align-items: center;
          gap: 24px;
        }
        .sb-left {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }
        .sb-copy {
          font-family: var(--H);
          font-size: clamp(13px, 1.5vw, 15px);
          font-weight: 700;
          letter-spacing: -.02em;
          color: var(--fg);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .sb-right {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-shrink: 0;
        }
        .sb-pricing-link {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .12em;
          color: var(--muted);
          text-decoration: none;
          transition: color .2s;
          text-transform: uppercase;
          white-space: nowrap;
        }
        .sb-pricing-link:hover { color: var(--fg); }
        .sb-close {
          background: none;
          border: none;
          color: var(--muted);
          font-size: 20px;
          line-height: 1;
          cursor: pointer;
          padding: 4px 6px;
          flex-shrink: 0;
          transition: color .2s;
        }
        .sb-close:hover { color: var(--fg); }
        @media (max-width: 640px) {
          .sb-pricing-link { display: none; }
          .sb-copy { font-size: 13px; }
        }
        @media (max-width: 480px) {
          .sb-inner { gap: 12px; padding: 10px var(--page-px); }
          .sb-left .cat-num { display: none; }
        }
      `}</style>
    </>
  )
}

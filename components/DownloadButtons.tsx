'use client'

interface DownloadButtonsProps {
  size?: 'sm' | 'lg'
}

export default function DownloadButtons({ size = 'lg' }: DownloadButtonsProps) {
  return (
    <div className={`db-wrap db-wrap--${size}`}>
      <a
        href="https://github.com/marvinemmy/marcus-vance-network/releases/latest/download/marcus-vance-latest.apk"
        className="db-btn db-btn--primary"
        download
      >
        <span className="db-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M17.523 15.341a.723.723 0 0 1-.723-.724.723.723 0 0 1 .723-.723.723.723 0 0 1 .724.723.723.723 0 0 1-.724.724m-11.046 0a.723.723 0 0 1-.724-.724.723.723 0 0 1 .724-.723.723.723 0 0 1 .723.723.723.723 0 0 1-.723.724m11.405-6.025l1.449-2.509a.301.301 0 0 0-.109-.41.301.301 0 0 0-.412.108l-1.468 2.543A9.09 9.09 0 0 0 12 8.018a9.09 9.09 0 0 0-5.342 1.03L5.19 6.505a.301.301 0 0 0-.412-.108.301.301 0 0 0-.109.41l1.449 2.509C3.533 10.586 1.974 13.106 2 16h20c.026-2.894-1.533-5.414-4.118-6.684z"/>
          </svg>
        </span>
        <span className="db-text">
          <span className="db-sub">Android — direct APK</span>
          <span className="db-label">Download Free</span>
        </span>
      </a>

      <style>{`
        .db-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          align-items: center;
        }
        .db-wrap--lg { gap: 12px; }
        .db-wrap--sm { gap: 8px; }

        .db-btn {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          background: var(--glass2);
          border: 1px solid var(--border2);
          border-radius: 12px;
          text-decoration: none;
          color: var(--fg);
          transition: border-color .2s, background .2s, transform .2s;
          cursor: pointer;
          position: relative;
          overflow: hidden;
        }
        .db-wrap--lg .db-btn { padding: 13px 18px; min-width: 200px; }
        .db-wrap--sm .db-btn { padding: 9px 13px; min-width: 160px; }

        .db-btn--primary {
          background: linear-gradient(135deg, rgba(196,150,58,0.12) 0%, rgba(196,150,58,0.04) 100%);
          border-color: rgba(196,150,58,0.35);
        }

        .db-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(196,150,58,0.07) 0%, transparent 60%);
          opacity: 0;
          transition: opacity .25s;
        }
        .db-btn:hover { border-color: var(--gold2); background: rgba(196,150,58,0.1); transform: translateY(-2px); }
        .db-btn:hover::before { opacity: 1; }
        .db-btn:active { transform: translateY(0); }

        .db-icon {
          color: var(--gold2);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: color .2s;
        }
        .db-wrap--sm .db-icon svg { width: 15px; height: 15px; }

        .db-text {
          display: flex;
          flex-direction: column;
          gap: 1px;
          min-width: 0;
        }

        .db-sub {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--muted);
          white-space: nowrap;
          transition: color .2s;
        }
        .db-wrap--sm .db-sub { font-size: 8px; letter-spacing: .08em; }

        .db-label {
          font-family: var(--H);
          font-weight: 700;
          letter-spacing: -.01em;
          white-space: nowrap;
          color: var(--fg);
          transition: color .2s;
        }
        .db-wrap--lg .db-label { font-size: 14px; }
        .db-wrap--sm .db-label { font-size: 12px; }

        .db-btn:hover .db-sub  { color: var(--gold2); }
        .db-btn:hover .db-label { color: var(--fg); }

        @media (max-width: 640px) {
          .db-wrap--lg { gap: 8px; }
          .db-wrap--lg .db-btn { padding: 10px 14px; min-width: 160px; }
          .db-wrap--lg .db-label { font-size: 13px; }
        }
        @media (max-width: 480px) {
          .db-wrap { width: 100%; }
          .db-btn { flex: 1 1 100%; min-width: 0 !important; }
        }
      `}</style>
    </div>
  )
}

'use client'

interface DownloadButtonsProps {
  size?: 'sm' | 'lg'
}

const PLATFORMS = [
  {
    key: 'windows',
    label: 'Windows',
    sub: '.exe installer',
    href: '/marcus-vance-setup.exe',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M3 5.557L10.264 4.5v7.264H3V5.557zM11.088 4.373L21 2.998v8.766h-9.912V4.373zM3 12.236h7.264v7.264L3 18.443V12.236zM11.088 12.236H21v8.766l-9.912-1.375v-7.391z"/>
      </svg>
    ),
  },
  {
    key: 'macos',
    label: 'macOS',
    sub: '.dmg installer',
    href: '/marcus-vance.dmg',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
      </svg>
    ),
  },
  {
    key: 'ios',
    label: 'iOS',
    sub: 'App Store',
    href: '#ios-download',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M11.624 7.222c-.876 0-2.232-.996-3.66-.96-1.884.024-3.612 1.092-4.584 2.784-1.956 3.396-.504 8.412 1.404 11.172.936 1.344 2.04 2.856 3.504 2.808 1.404-.06 1.932-.912 3.636-.912 1.692 0 2.172.912 3.66.876 1.512-.024 2.472-1.368 3.396-2.724 1.068-1.56 1.512-3.072 1.536-3.156-.036-.012-2.94-1.128-2.976-4.488-.024-2.808 2.292-4.152 2.4-4.212-1.32-1.932-3.348-2.148-4.056-2.196-1.848-.144-3.396 1.008-4.26 1.008zm3.12-2.832c.78-.936 1.296-2.244 1.152-3.552-1.116.048-2.46.744-3.264 1.68-.72.828-1.344 2.16-1.176 3.432 1.236.096 2.508-.636 3.288-1.56z"/>
      </svg>
    ),
  },
  {
    key: 'android',
    label: 'Android',
    sub: 'APK direct download',
    href: '/marcus-vance.apk',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.523 15.341a.723.723 0 0 1-.723-.724.723.723 0 0 1 .723-.723.723.723 0 0 1 .724.723.723.723 0 0 1-.724.724m-11.046 0a.723.723 0 0 1-.724-.724.723.723 0 0 1 .724-.723.723.723 0 0 1 .723.723.723.723 0 0 1-.723.724m11.405-6.025l1.449-2.509a.301.301 0 0 0-.109-.41.301.301 0 0 0-.412.108l-1.468 2.543A9.09 9.09 0 0 0 12 8.018a9.09 9.09 0 0 0-5.342 1.03L5.19 6.505a.301.301 0 0 0-.412-.108.301.301 0 0 0-.109.41l1.449 2.509C3.533 10.586 1.974 13.106 2 16h20c.026-2.894-1.533-5.414-4.118-6.684z"/>
      </svg>
    ),
  },
] as const

export default function DownloadButtons({ size = 'lg' }: DownloadButtonsProps) {
  const isLg = size === 'lg'

  return (
    <div className={`db-wrap db-wrap--${size}`}>
      {PLATFORMS.map((p) => (
        <a
          key={p.key}
          href={p.href}
          className="db-btn"
          {...(p.href.startsWith('/') && !p.href.includes('#')
            ? { download: true }
            : {})}
        >
          <span className="db-icon">{p.icon}</span>
          <span className="db-text">
            <span className="db-sub">{p.sub}</span>
            <span className="db-label">{p.label}</span>
          </span>
        </a>
      ))}

      <style>{`
        .db-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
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
        .db-wrap--lg .db-btn { padding: 13px 18px; min-width: 148px; }
        .db-wrap--sm .db-btn { padding: 9px 13px; min-width: 120px; }

        .db-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(196,150,58,0.07) 0%, transparent 60%);
          opacity: 0;
          transition: opacity .25s;
        }
        .db-btn:hover { border-color: var(--gold2); background: rgba(196,150,58,0.06); transform: translateY(-2px); }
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
          .db-wrap--lg .db-btn { padding: 10px 14px; min-width: 130px; }
          .db-wrap--lg .db-label { font-size: 13px; }
        }
        @media (max-width: 480px) {
          .db-wrap { width: 100%; }
          .db-btn { flex: 1 1 calc(50% - 5px); min-width: 0 !important; }
        }
      `}</style>
    </div>
  )
}

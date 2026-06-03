import type { Metadata } from 'next'
import Link from 'next/link'

export const revalidate = 86400

export const metadata: Metadata = {
  title: 'Download Marcus Vance — Windows, macOS, iOS, Android',
  description:
    'One app. All courses. All podcasts. AI-powered coaching. Available on Windows, macOS, iOS, and Android. Download free and start today.',
}

const PLATFORMS = [
  {
    name: 'Windows',
    label: 'EXE Installer',
    href: '/marcus-vance-setup.exe',
    buttonText: 'Download for Windows',
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor">
        <path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-12.9-1.801" />
      </svg>
    ),
  },
  {
    name: 'macOS',
    label: 'DMG Installer',
    href: '/marcus-vance.dmg',
    buttonText: 'Download for macOS',
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 2c4.418 0 8 3.582 8 8s-3.582 8-8 8-8-3.582-8-8 3.582-8 8-8zm-.5 2v1.5h1V6h-1zm0 3v7h1V11h-1zm-3 2.5v1h7v-1H8.5z" />
      </svg>
    ),
  },
  {
    name: 'iOS',
    label: 'App Store',
    href: '#',
    buttonText: 'Coming to App Store',
    pending: true,
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
      </svg>
    ),
  },
  {
    name: 'Android',
    label: 'APK Direct',
    href: '/marcus-vance.apk',
    buttonText: 'Download APK',
    icon: (
      <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor">
        <path d="M3.18 23.76c.38.21.8.24 1.18.09L14.5 12 4.36.15C3.98.0 3.56.03 3.18.24 2.42.68 2 1.52 2 2.5v19c0 .98.42 1.82 1.18 2.26zM16.5 13.5l2.76 2.77-9.35 5.29L16.5 13.5zm2.76-5.77L16.5 10.5 9.91 2.44l9.35 5.29zM21.5 10.5c.83.48 1 1.08 1 1.5s-.17 1.02-1 1.5l-2.5 1.5-3-3 3-3 2.5 1.5z" />
      </svg>
    ),
  },
]

const FEATURES = [
  { num: '01', title: '1000+ Courses', desc: 'Full library across every discipline — marketing, funnels, business, mindset, and more.' },
  { num: '02', title: 'Full Podcast Library', desc: 'Every series, every episode. Stream or download for offline listening.' },
  { num: '03', title: 'AI Advisor', desc: 'Get personalized recommendations and answers powered by the Marcus Intelligence system.' },
  { num: '04', title: 'Offline Mode', desc: 'Download courses and podcasts. Learn anywhere — no internet required.' },
  { num: '05', title: 'Progress Sync', desc: 'Your progress syncs across all devices instantly. Pick up exactly where you left off.' },
  { num: '06', title: 'AI Node Management', desc: '18 AI agents working in the background — curating, updating, and optimizing your experience.' },
]

export default function DownloadPage() {
  return (
    <>
      {/* Hero */}
      <section className="dl-hero">
        <div className="dl-hero-inner container">
          <span className="cat-num dl-eyebrow">MARCUS VANCE — APPLICATION</span>
          <h1 className="dl-title">
            Download<br />
            <em className="grad-text" style={{ fontStyle: 'normal' }}>Marcus Vance.</em>
          </h1>
          <p className="dl-sub">
            One app. All courses. All podcasts. AI-powered. Available on all platforms.
          </p>
        </div>
      </section>

      {/* Platform cards */}
      <section className="dl-platforms">
        <div className="container">
          <div className="dl-platform-grid">
            {PLATFORMS.map((p) => (
              <div key={p.name} className={`dl-card glass-card${p.pending ? ' dl-card--pending' : ''}`}>
                <div className="dl-card-icon">{p.icon}</div>
                <div className="dl-card-platform cat-num">{p.name}</div>
                <div className="dl-card-label">{p.label}</div>
                {p.pending ? (
                  <span className="dl-btn dl-btn--pending">
                    {p.buttonText}
                  </span>
                ) : (
                  <a href={p.href} className="dl-btn btn-gold" download>
                    {p.buttonText} ↓
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What's included */}
      <section className="dl-features">
        <div className="dl-features-eyebrow">
          <span className="cat-num">WHAT&apos;S INCLUDED</span>
          <div className="dl-features-rule" />
          <span className="cat-num dl-features-sub">Everything. No asterisks.</span>
        </div>
        <div className="container">
          <div className="dl-features-grid">
            {FEATURES.map((f) => (
              <div key={f.num} className="dl-feature-item">
                <span className="dl-feature-num">{f.num}</span>
                <div className="dl-feature-body">
                  <h3 className="dl-feature-title">{f.title}</h3>
                  <p className="dl-feature-desc">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Secondary CTA */}
      <section className="dl-signin">
        <div className="container">
          <div className="dl-signin-inner">
            <p className="dl-signin-text">Already have an account?</p>
            <Link href="/login" className="btn-text">
              Sign in →
            </Link>
          </div>
        </div>
      </section>

      <style>{`
        /* ── HERO ─── */
        .dl-hero {
          padding: calc(var(--nav-h) + 80px) 0 80px;
          border-bottom: 1px solid var(--border);
          background: radial-gradient(ellipse 80% 60% at 50% 0%, rgba(196,150,58,0.07) 0%, transparent 65%);
          text-align: center;
        }
        .dl-hero-inner {
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .dl-eyebrow {
          display: block;
          margin-bottom: 24px;
          color: var(--gold2);
        }
        .dl-title {
          font-family: var(--H);
          font-size: clamp(60px, 12vw, 160px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.88;
          margin-bottom: 32px;
        }
        .dl-sub {
          font-size: clamp(15px, 2vw, 20px);
          color: var(--muted);
          line-height: 1.7;
          max-width: 520px;
        }

        /* ── PLATFORM CARDS ─── */
        .dl-platforms {
          padding: 80px 0;
          border-bottom: 1px solid var(--border);
        }
        .dl-platform-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }
        .dl-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 16px;
          padding: 32px 28px;
          transition: border-color .25s;
        }
        .dl-card:hover {
          border-color: rgba(196,150,58,.35);
        }
        .dl-card--pending {
          opacity: 0.6;
        }
        .dl-card-icon {
          color: var(--gold2);
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .dl-card-platform {
          letter-spacing: .14em;
          color: var(--muted);
          font-size: 9px;
        }
        .dl-card-label {
          font-family: var(--H);
          font-size: 20px;
          font-weight: 900;
          letter-spacing: -0.03em;
          color: var(--fg);
          flex: 1;
        }
        .dl-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          padding: 13px 24px;
          border-radius: 100px;
          text-decoration: none;
          transition: background .2s, border-color .2s, color .2s;
          white-space: nowrap;
          width: 100%;
          text-align: center;
        }
        .dl-btn--pending {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .1em;
          color: var(--dim);
          border: 1px solid var(--border);
          padding: 13px 24px;
          border-radius: 100px;
          cursor: default;
        }

        /* ── FEATURES ─── */
        .dl-features {
          border-bottom: 1px solid var(--border);
          background: var(--bg1);
        }
        .dl-features-eyebrow {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 40px var(--page-px);
          border-bottom: 1px solid var(--border);
        }
        .dl-features-rule {
          flex: 1;
          height: 1px;
          background: var(--border);
        }
        .dl-features-sub {
          color: var(--muted);
          white-space: nowrap;
        }
        .dl-features-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1px;
          background: var(--border);
          border-left: 1px solid var(--border);
          border-right: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
        }
        .dl-feature-item {
          background: var(--bg1);
          padding: 36px 32px;
          display: flex;
          gap: 20px;
          align-items: flex-start;
          transition: background .25s;
        }
        .dl-feature-item:hover {
          background: var(--bg2);
        }
        .dl-feature-num {
          font-family: var(--MONO);
          font-size: 11px;
          letter-spacing: .1em;
          color: var(--gold2);
          flex-shrink: 0;
          margin-top: 3px;
        }
        .dl-feature-body {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .dl-feature-title {
          font-family: var(--H);
          font-size: 16px;
          font-weight: 800;
          letter-spacing: -0.025em;
          color: var(--fg);
        }
        .dl-feature-desc {
          font-size: 13px;
          color: var(--muted);
          line-height: 1.7;
        }

        /* ── SIGN IN ─── */
        .dl-signin {
          padding: 48px 0;
        }
        .dl-signin-inner {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          flex-wrap: wrap;
        }
        .dl-signin-text {
          font-size: 15px;
          color: var(--muted);
        }

        /* ── RESPONSIVE ─── */
        @media (max-width: 1000px) {
          .dl-platform-grid { grid-template-columns: repeat(2, 1fr); }
          .dl-features-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 640px) {
          .dl-platform-grid { grid-template-columns: 1fr; }
          .dl-features-grid { grid-template-columns: 1fr; }
          .dl-hero { padding: calc(var(--nav-h) + 48px) 0 56px; }
          .dl-features-eyebrow { flex-wrap: wrap; }
          .dl-features-sub { display: none; }
        }
      `}</style>
    </>
  )
}

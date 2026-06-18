import type { Metadata } from 'next'

export const revalidate = 86400

export const metadata: Metadata = {
  title: 'Download Marcus Vance — Android APK',
  description:
    'One app. All courses. All podcasts. AI-powered coaching. Android APK — direct download, no App Store required. Free to download.',
}

const FEATURES = [
  { num: '01', title: 'Premium Course Library', desc: 'Full library across every discipline — marketing, funnels, business, mindset, and more.' },
  { num: '02', title: 'Full Podcast Library', desc: 'Every series, every episode. Stream or download for offline listening.' },
  { num: '03', title: 'AI Advisor', desc: 'Get personalized recommendations and answers powered by the Marcus Intelligence system.' },
  { num: '04', title: 'Offline Mode', desc: 'Download courses and podcasts. Learn anywhere — no internet required.' },
  { num: '05', title: 'Progress Sync', desc: 'Your progress syncs across all devices instantly. Pick up exactly where you left off.' },
  { num: '06', title: 'AI-Powered Coaching', desc: 'Intelligent agents working in the background — curating, updating, and optimizing your experience.' },
]

const INSTALL_STEPS = [
  { n: '1', text: 'Tap the Download button — the .apk file will download to your device.' },
  { n: '2', text: "Open your browser's Downloads or tap the notification." },
  { n: '3', text: 'Android will warn "Install from unknown sources" — tap Settings.' },
  { n: '4', text: 'Enable "Install unknown apps" for your browser or file manager.' },
  { n: '5', text: 'Go back and tap Install.' },
  { n: '6', text: 'Once installed, open Marcus Vance and create your account or log in.' },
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
            One app. All courses. All podcasts. AI-powered coaching. Android — direct APK download.
          </p>
        </div>
      </section>

      {/* Download section */}
      <section className="dl-platforms">
        <div className="container">
          <div className="dl-single-wrap">
            <div className="dl-card glass-card dl-card--android">
              <div className="dl-card-icon">
                <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3.18 23.76c.38.21.8.24 1.18.09L14.5 12 4.36.15C3.98.0 3.56.03 3.18.24 2.42.68 2 1.52 2 2.5v19c0 .98.42 1.82 1.18 2.26zM16.5 13.5l2.76 2.77-9.35 5.29L16.5 13.5zm2.76-5.77L16.5 10.5 9.91 2.44l9.35 5.29zM21.5 10.5c.83.48 1 1.08 1 1.5s-.17 1.02-1 1.5l-2.5 1.5-3-3 3-3 2.5 1.5z" />
                </svg>
              </div>
              <div className="dl-card-platform cat-num">ANDROID</div>
              <div className="dl-card-label">APK Direct Download</div>
              <div className="dl-card-desc">
                Download the APK file directly to your Android device. No Play Store required.
              </div>
              <a href="https://github.com/marvinemmy/marcus-vance-network/releases/latest/download/marcus-vance-latest.apk" className="dl-btn btn-gold" download>
                Download APK ↓
              </a>
              <div className="dl-nocc-badge">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                No credit card required
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Install guide */}
      <section className="dl-guide">
        <div className="dl-guide-eyebrow">
          <span className="cat-num">HOW TO INSTALL THE APK ON ANDROID</span>
          <div className="dl-guide-rule" />
          <span className="cat-num dl-guide-sub">Step-by-step</span>
        </div>
        <div className="container">
          <div className="dl-guide-grid">
            {INSTALL_STEPS.map((step) => (
              <div key={step.n} className="dl-guide-step">
                <span className="dl-guide-num">{step.n}</span>
                <p className="dl-guide-text">{step.text}</p>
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

      {/* Repeat CTA after features — capture intent at bottom of page */}
      <section className="dl-bottom-cta">
        <div className="container dl-bottom-cta-inner">
          <div>
            <h2 className="dl-bottom-cta-title">Ready to start?</h2>
            <p className="dl-bottom-cta-sub">Direct APK — no Play Store, no credit card.</p>
          </div>
          <a
            href="https://github.com/marvinemmy/marcus-vance-network/releases/latest/download/marcus-vance-latest.apk"
            className="dl-btn btn-gold"
            download
            style={{ width: 'auto', padding: '16px 40px' }}
          >
            Download APK ↓
          </a>
        </div>
      </section>

      {/* Social proof strip */}
      <section className="dl-proof">
        <div className="container">
          <div className="dl-proof-inner">
            {[
              { n: '12,400+', label: 'Entrepreneurs trained' },
              { n: '877',     label: 'Premium courses' },
              { n: '111',     label: 'Podcast episodes' },
              { n: '18',      label: 'AI agents running' },
            ].map(s => (
              <div key={s.label} className="dl-proof-stat">
                <span className="dl-proof-n">{s.n}</span>
                <span className="dl-proof-lbl">{s.label}</span>
              </div>
            ))}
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

        /* ── PLATFORM CARD ─── */
        .dl-platforms {
          padding: 80px 0;
          border-bottom: 1px solid var(--border);
        }
        .dl-single-wrap {
          display: flex;
          justify-content: center;
        }
        .dl-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 16px;
          padding: 36px 40px;
          width: 100%;
          max-width: 480px;
          transition: border-color .25s;
        }
        .dl-card:hover {
          border-color: rgba(196,150,58,.35);
        }
        .dl-card--android {
          background: radial-gradient(ellipse 80% 60% at 0% 100%, rgba(196,150,58,0.05) 0%, transparent 70%);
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
          font-size: 24px;
          font-weight: 900;
          letter-spacing: -0.03em;
          color: var(--fg);
        }
        .dl-card-desc {
          font-size: 13px;
          color: var(--muted);
          line-height: 1.7;
          max-width: 360px;
        }
        .dl-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          padding: 16px 36px;
          border-radius: 100px;
          text-decoration: none;
          transition: background .2s, border-color .2s, color .2s;
          white-space: nowrap;
          width: 100%;
          text-align: center;
        }
        .dl-nocc-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .08em;
          text-transform: uppercase;
          color: var(--gold2);
          background: rgba(196,150,58,.07);
          border: 1px solid rgba(196,150,58,.2);
          padding: 6px 14px;
          border-radius: 100px;
          width: fit-content;
        }

        /* ── INSTALL GUIDE ─── */
        .dl-guide {
          border-bottom: 1px solid var(--border);
          background: var(--bg1);
        }
        .dl-guide-eyebrow {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 40px var(--page-px);
          border-bottom: 1px solid var(--border);
        }
        .dl-guide-rule {
          flex: 1;
          height: 1px;
          background: var(--border);
        }
        .dl-guide-sub {
          color: var(--muted);
          white-space: nowrap;
        }
        .dl-guide-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1px;
          background: var(--border);
          border-left: 1px solid var(--border);
          border-right: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
        }
        .dl-guide-step {
          background: var(--bg1);
          padding: 32px 28px;
          display: flex;
          gap: 18px;
          align-items: flex-start;
          transition: background .25s;
        }
        .dl-guide-step:hover {
          background: var(--bg2);
        }
        .dl-guide-num {
          font-family: var(--MONO);
          font-size: 28px;
          font-weight: 400;
          color: var(--gold2);
          opacity: .5;
          flex-shrink: 0;
          line-height: 1.2;
          letter-spacing: -.02em;
        }
        .dl-guide-text {
          font-size: 14px;
          color: var(--fg2);
          line-height: 1.75;
          padding-top: 4px;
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

        /* ── BOTTOM CTA ─── */
        .dl-bottom-cta {
          padding: 64px 0;
          border-top: 1px solid var(--border);
          background: radial-gradient(ellipse 70% 60% at 50% 50%, rgba(196,150,58,.06) 0%, transparent 65%);
        }
        .dl-bottom-cta-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 32px;
          flex-wrap: wrap;
        }
        .dl-bottom-cta-title {
          font-family: var(--H);
          font-size: clamp(28px, 4vw, 48px);
          font-weight: 900;
          letter-spacing: -.04em;
          line-height: 1;
          margin-bottom: 8px;
        }
        .dl-bottom-cta-sub {
          font-size: 14px;
          color: var(--muted);
        }
        @media (max-width: 640px) {
          .dl-bottom-cta-inner { flex-direction: column; align-items: flex-start; }
        }

        /* ── SOCIAL PROOF ─── */
        .dl-proof {
          padding: 56px 0;
          border-top: 1px solid var(--border);
          background: var(--bg1);
        }
        .dl-proof-inner {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1px;
          background: var(--border);
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
        }
        .dl-proof-stat {
          background: var(--bg1);
          padding: 28px 24px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          text-align: center;
          transition: background .25s;
        }
        .dl-proof-stat:hover { background: var(--bg2); }
        .dl-proof-n {
          font-family: var(--H);
          font-size: clamp(28px, 4vw, 44px);
          font-weight: 900;
          letter-spacing: -.04em;
          background: linear-gradient(135deg, var(--gold), var(--gold2));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1;
        }
        .dl-proof-lbl {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--muted);
        }
        @media (max-width: 640px) {
          .dl-proof-inner { grid-template-columns: repeat(2, 1fr); }
        }

        /* ── RESPONSIVE ─── */
        @media (max-width: 1000px) {
          .dl-features-grid { grid-template-columns: repeat(2, 1fr); }
          .dl-guide-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 640px) {
          .dl-features-grid { grid-template-columns: 1fr; }
          .dl-guide-grid { grid-template-columns: 1fr; }
          .dl-hero { padding: calc(var(--nav-h) + 48px) 0 56px; }
          .dl-features-eyebrow { flex-wrap: wrap; }
          .dl-guide-eyebrow { flex-wrap: wrap; }
          .dl-features-sub { display: none; }
          .dl-guide-sub { display: none; }
          .dl-card { padding: 28px 24px; }
        }
      `}</style>
    </>
  )
}

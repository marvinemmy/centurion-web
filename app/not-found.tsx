import Link from 'next/link'

export default function NotFound() {
  return (
    <>
      <div className="nf-wrap">
        <div className="nf-inner">
          <span className="cat-num" style={{ display: 'block', marginBottom: 24 }}>
            ERROR — 404
          </span>
          <div className="nf-code">404</div>
          <h1 className="nf-title">
            Page not<br />
            <em className="grad-text" style={{ fontStyle: 'normal' }}>found.</em>
          </h1>
          <p className="nf-sub">
            The page you&rsquo;re looking for doesn&rsquo;t exist or has been moved.
          </p>
          <div className="nf-actions">
            <Link href="/" className="btn-gold" style={{ fontSize: '14px', padding: '16px 36px' }}>
              Back to home →
            </Link>
            <Link href="/download" className="btn-outline" style={{ fontSize: '13px', padding: '16px 32px' }}>
              Browse courses
            </Link>
          </div>
          <div className="nf-rule" />
          <div className="nf-links">
            {[
              { href: '/pricing',  label: 'Pricing' },
              { href: '/results',  label: 'Results' },
              { href: '/blog',     label: 'Blog' },
              { href: '/contact',  label: 'Contact' },
            ].map(l => (
              <Link key={l.href} href={l.href} className="btn-text" style={{ fontSize: '10px' }}>
                {l.label} →
              </Link>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .nf-wrap {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 80px var(--page-px);
          background:
            radial-gradient(ellipse 60% 50% at 50% 0%, rgba(196,150,58,0.07) 0%, transparent 70%);
        }
        .nf-inner {
          max-width: 640px;
          width: 100%;
        }
        .nf-code {
          font-family: var(--MONO);
          font-size: clamp(80px, 18vw, 180px);
          font-weight: 400;
          letter-spacing: -0.06em;
          line-height: 1;
          color: var(--border2);
          margin-bottom: -16px;
        }
        .nf-title {
          font-family: var(--H);
          font-size: clamp(48px, 8vw, 96px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.9;
          margin-bottom: 28px;
        }
        .nf-sub {
          font-size: 16px;
          color: var(--muted);
          line-height: 1.75;
          max-width: 400px;
          margin-bottom: 40px;
        }
        .nf-actions {
          display: flex;
          gap: 14px;
          flex-wrap: wrap;
          margin-bottom: 48px;
        }
        .nf-rule {
          height: 1px;
          background: var(--border);
          margin-bottom: 28px;
        }
        .nf-links {
          display: flex;
          gap: 28px;
          flex-wrap: wrap;
        }
        @media (max-width: 480px) {
          .nf-actions { flex-direction: column; }
        }
      `}</style>
    </>
  )
}

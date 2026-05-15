export default function BlogLoading() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="sk sk-eyebrow" />
          <div className="sk sk-h1" />
          <div className="sk sk-sub" />
        </div>
      </section>
      <section style={{ padding: '60px 0 120px' }}>
        <div className="container">
          <div className="sk-blog-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="sk-blog-card glass-card">
                <div className="sk sk-img" />
                <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="sk sk-date" />
                  <div className="sk sk-title" />
                  <div className="sk sk-line" />
                  <div className="sk sk-line" style={{ width: '80%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <style>{`
        .sk {
          background: linear-gradient(90deg, var(--bg2) 25%, var(--bg3) 50%, var(--bg2) 75%);
          background-size: 400% 100%;
          animation: skShimmer 1.6s ease-in-out infinite;
          border-radius: 6px;
        }
        @keyframes skShimmer {
          0%   { background-position: 100% 50%; }
          100% { background-position: 0%   50%; }
        }
        .sk-eyebrow { height: 22px; width: 120px; border-radius: 100px; margin: 0 auto 20px; }
        .sk-h1 { height: clamp(44px,8vw,80px); width: 50%; margin: 0 auto 16px; }
        .sk-sub { height: 18px; width: 36%; margin: 0 auto; }
        .sk-blog-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 24px; }
        .sk-blog-card { overflow: hidden; }
        .sk-img { height: 220px; border-radius: 0; }
        .sk-date { height: 11px; width: 100px; border-radius: 100px; }
        .sk-title { height: 18px; }
        .sk-line { height: 13px; }
        @media (max-width: 900px) { .sk-blog-grid { grid-template-columns: repeat(2,1fr); } }
        @media (max-width: 600px) { .sk-blog-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  )
}

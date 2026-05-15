export default function CoursesLoading() {
  return (
    <>
      <section className="page-hero f-hero">
        <div className="container">
          <div className="sk sk-eyebrow" />
          <div className="sk sk-h1" />
          <div className="sk sk-sub" />
        </div>
      </section>
      <section style={{ padding: '60px 0 120px' }}>
        <div className="container">
          <div className="sk-controls">
            {[1,2,3,4].map(i => <div key={i} className="sk sk-filter" />)}
          </div>
          <div className="sk-grid">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="sk-card glass-card">
                <div className="sk sk-img" />
                <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="sk sk-title" />
                  <div className="sk sk-line" style={{ width: '75%' }} />
                  <div className="sk sk-line" style={{ width: '55%' }} />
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
        .sk-eyebrow { height: 22px; width: 140px; border-radius: 100px; margin: 0 auto 20px; }
        .sk-h1 { height: clamp(44px,8vw,80px); width: 60%; margin: 0 auto 16px; }
        .sk-sub { height: 18px; width: 40%; margin: 0 auto; }
        .sk-controls { display: flex; gap: 8px; margin-bottom: 32px; }
        .sk-filter { height: 34px; width: 100px; border-radius: 4px; }
        .sk-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 2px; }
        .sk-card { overflow: hidden; }
        .sk-img { height: 180px; border-radius: 0; }
        .sk-title { height: 16px; }
        .sk-line { height: 12px; }
        @media (max-width: 1100px) { .sk-grid { grid-template-columns: repeat(2,1fr); } }
        @media (max-width: 640px) { .sk-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  )
}

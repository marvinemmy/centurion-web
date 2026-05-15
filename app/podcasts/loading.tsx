export default function PodcastLoading() {
  return (
    <>
      <section style={{ padding: 'calc(var(--nav-h) + 60px) 0 80px', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 80, alignItems: 'center' }}>
            <div>
              <div className="sk" style={{ height: 11, width: 200, borderRadius: 100, marginBottom: 20 }} />
              <div className="sk" style={{ height: 80, width: '70%', marginBottom: 16 }} />
              <div className="sk" style={{ height: 80, width: '50%', marginBottom: 28 }} />
              <div className="sk" style={{ height: 16, width: '80%', marginBottom: 8 }} />
              <div className="sk" style={{ height: 16, width: '60%', marginBottom: 32 }} />
              <div style={{ display: 'flex', gap: 12 }}>
                <div className="sk" style={{ height: 44, width: 160, borderRadius: 100 }} />
                <div className="sk" style={{ height: 44, width: 120, borderRadius: 100 }} />
              </div>
            </div>
            <div className="sk" style={{ width: 280, height: 280, borderRadius: 20 }} />
          </div>
        </div>
      </section>

      <section style={{ padding: '48px 0 120px' }}>
        <div className="container">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '80px 72px 1fr auto', gap: 24, alignItems: 'center', padding: '28px 0', borderBottom: '1px solid var(--border)' }}>
              <div className="sk" style={{ height: 32, borderRadius: 4 }} />
              <div className="sk" style={{ height: 72, width: 72, borderRadius: 10 }} />
              <div>
                <div className="sk" style={{ height: 11, width: 100, marginBottom: 10, borderRadius: 100 }} />
                <div className="sk" style={{ height: 18, marginBottom: 8 }} />
                <div className="sk" style={{ height: 12, width: '70%' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
                <div className="sk" style={{ height: 11, width: 48, borderRadius: 100 }} />
                <div className="sk" style={{ height: 11, width: 80, borderRadius: 100 }} />
              </div>
            </div>
          ))}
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
        @media(max-width:900px) { .pod-cover { display:none; } }
      `}</style>
    </>
  )
}

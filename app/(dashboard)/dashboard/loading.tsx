export default function DashboardLoading() {
  return (
    <>
      <div style={{ marginBottom: 40 }}>
        <div className="sk" style={{ height: 44, width: 220, marginBottom: 8 }} />
        <div className="sk" style={{ height: 16, width: 180 }} />
      </div>
      <div className="sk-stats">
        {[1,2,3,4].map(i => (
          <div key={i} className="glass-card" style={{ padding: 24 }}>
            <div className="sk" style={{ height: 40, width: 80, marginBottom: 10 }} />
            <div className="sk" style={{ height: 14, width: 120, marginBottom: 6 }} />
            <div className="sk" style={{ height: 11, width: 90 }} />
          </div>
        ))}
      </div>
      <div className="sk-section">
        <div className="sk" style={{ height: 18, width: 160, marginBottom: 20 }} />
        <div className="sk-course-grid">
          {[1,2,3].map(i => (
            <div key={i} className="glass-card" style={{ overflow: 'hidden' }}>
              <div className="sk" style={{ height: 3, borderRadius: 0 }} />
              <div style={{ padding: 16 }}>
                <div className="sk" style={{ height: 14, marginBottom: 8 }} />
                <div className="sk" style={{ height: 11, width: '60%' }} />
              </div>
            </div>
          ))}
        </div>
      </div>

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
        .sk-stats { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; margin-bottom: 48px; }
        .sk-section { margin-top: 8px; }
        .sk-course-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; }
        @media (max-width: 1100px) { .sk-stats { grid-template-columns: repeat(2,1fr); } .sk-course-grid { grid-template-columns: repeat(2,1fr); } }
        @media (max-width: 640px) { .sk-stats { grid-template-columns: 1fr; } .sk-course-grid { grid-template-columns: 1fr; } }
      `}</style>
    </>
  )
}

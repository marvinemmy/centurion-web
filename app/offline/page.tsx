'use client'

export default function OfflinePage() {
  return (
    <div style={{
      minHeight: '100vh', background: '#0A0A0A', display: 'flex',
      flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'system-ui', color: '#F0EDE6', gap: 16, padding: 24
    }}>
      <div style={{ fontSize: 48 }}>📡</div>
      <h1 style={{ fontSize: 24, fontWeight: 900, letterSpacing: -1, margin: 0 }}>
        Hors ligne
      </h1>
      <p style={{ color: 'rgba(240,237,230,.5)', textAlign: 'center', maxWidth: 320, margin: 0 }}>
        Reconnecte-toi pour accéder à tes cours. Tes progrès sont sauvegardés.
      </p>
      <button
        onClick={() => window.location.reload()}
        style={{
          marginTop: 8, background: '#E8B84B', color: '#0A0A0A',
          border: 'none', borderRadius: 100, padding: '14px 32px',
          fontSize: 12, fontWeight: 800, letterSpacing: 2, cursor: 'pointer'
        }}
      >
        RÉESSAYER
      </button>
    </div>
  )
}

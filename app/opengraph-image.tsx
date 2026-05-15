import { ImageResponse } from 'next/og'

export const alt = 'Marcus Vance — Build Skills That Generate Income'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          background: '#050609',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '80px',
          position: 'relative',
          fontFamily: 'serif',
        }}
      >
        {/* Gold top bar */}
        <div
          style={{
            position: 'absolute',
            top: 0, left: 0, right: 0,
            height: '3px',
            background: 'linear-gradient(90deg, #C4963A, #E8B84B, #F5D07A, #E8B84B, #C4963A)',
          }}
        />

        {/* Corner catalog tag */}
        <div
          style={{
            position: 'absolute',
            top: 36, left: 48,
            fontFamily: 'monospace',
            fontSize: '11px',
            letterSpacing: '0.16em',
            color: '#C4963A',
            textTransform: 'uppercase',
          }}
        >
          MARCUSVANCE.COM
        </div>

        {/* Logo wordmark */}
        <div
          style={{
            fontFamily: 'serif',
            fontWeight: 900,
            fontSize: '15px',
            color: '#C4963A',
            letterSpacing: '0.28em',
            textTransform: 'uppercase',
            marginBottom: '44px',
          }}
        >
          ✦  MARCUS VANCE
        </div>

        {/* Main headline */}
        <div
          style={{
            fontWeight: 900,
            fontSize: '76px',
            color: '#F2F2F2',
            letterSpacing: '-0.045em',
            lineHeight: 0.95,
            textAlign: 'center',
            marginBottom: '32px',
          }}
        >
          Build Skills That
          <br />
          <span style={{ color: '#E8B84B' }}>Generate Income.</span>
        </div>

        {/* Subtitle */}
        <div
          style={{
            fontFamily: 'sans-serif',
            fontSize: '20px',
            color: '#797d82',
            textAlign: 'center',
            maxWidth: '680px',
            lineHeight: 1.6,
          }}
        >
          75 premium courses · Digital marketing, funnels & online business
        </div>

        {/* Stats row */}
        <div
          style={{
            display: 'flex',
            gap: '48px',
            marginTop: '52px',
            paddingTop: '32px',
            borderTop: '1px solid rgba(255,255,255,0.07)',
          }}
        >
          {['12,400+ Students', '75 Courses', '5 Disciplines'].map(stat => (
            <div
              key={stat}
              style={{
                fontFamily: 'monospace',
                fontSize: '12px',
                color: '#C4963A',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
              }}
            >
              {stat}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  )
}

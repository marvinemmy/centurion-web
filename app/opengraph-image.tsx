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
            background: 'linear-gradient(90deg, #C4963A, #E8B84B, #F5D07A)',
            display: 'flex',
          }}
        />

        {/* Corner tag */}
        <div
          style={{
            position: 'absolute',
            top: 36, left: 48,
            fontFamily: 'monospace',
            fontSize: '11px',
            letterSpacing: '0.16em',
            color: '#C4963A',
            display: 'flex',
          }}
        >
          MARCUSVANCE.COM
        </div>

        {/* Logo */}
        <div
          style={{
            fontFamily: 'serif',
            fontWeight: 900,
            fontSize: '15px',
            color: '#C4963A',
            letterSpacing: '0.28em',
            marginBottom: '44px',
            display: 'flex',
          }}
        >
          MARCUS VANCE
        </div>

        {/* Headline line 1 */}
        <div
          style={{
            fontWeight: 900,
            fontSize: '76px',
            color: '#F2F2F2',
            letterSpacing: '-0.045em',
            lineHeight: 1,
            marginBottom: '8px',
            display: 'flex',
          }}
        >
          Build Skills That
        </div>

        {/* Headline line 2 */}
        <div
          style={{
            fontWeight: 900,
            fontSize: '76px',
            color: '#E8B84B',
            letterSpacing: '-0.045em',
            lineHeight: 1,
            marginBottom: '32px',
            display: 'flex',
          }}
        >
          Generate Income.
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
            display: 'flex',
          }}
        >
          1,000 premium courses — Digital marketing, funnels &amp; online business
        </div>

        {/* Stats row */}
        <div
          style={{
            display: 'flex',
            gap: '48px',
            marginTop: '52px',
            paddingTop: '32px',
          }}
        >
          {['12,400+ Students', '1,000 Courses', '5 Disciplines'].map(stat => (
            <div
              key={stat}
              style={{
                fontFamily: 'monospace',
                fontSize: '12px',
                color: '#C4963A',
                letterSpacing: '0.12em',
                display: 'flex',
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

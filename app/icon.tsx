import { ImageResponse } from 'next/og'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: '#050609',
          borderRadius: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid rgba(196,150,58,0.4)',
        }}
      >
        <span
          style={{
            fontFamily: 'serif',
            fontWeight: 900,
            fontSize: 13,
            color: '#C4963A',
            letterSpacing: '-0.05em',
            lineHeight: 1,
          }}
        >
          MV
        </span>
      </div>
    ),
    { ...size }
  )
}

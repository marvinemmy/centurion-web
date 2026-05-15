'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="en">
      <body style={{ background: '#050609', color: '#F2F2F2', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 24px',
          textAlign: 'center',
          gap: '24px',
        }}>
          <p style={{ fontFamily: 'monospace', fontSize: '10px', letterSpacing: '.2em', color: '#4a4a4a' }}>
            ERROR — UNEXPECTED
          </p>
          <h1 style={{ fontFamily: 'system-ui, sans-serif', fontSize: 'clamp(40px, 8vw, 80px)', fontWeight: 900, letterSpacing: '-0.05em', lineHeight: 0.9, margin: 0 }}>
            Something<br />went wrong.
          </h1>
          <p style={{ color: '#797d82', fontSize: '15px', lineHeight: 1.7, maxWidth: 400 }}>
            An unexpected error occurred. Please try refreshing or go back to the homepage.
          </p>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              onClick={reset}
              style={{
                background: 'linear-gradient(135deg, #C4963A, #E8B84B)',
                color: '#000',
                border: 'none',
                borderRadius: 100,
                padding: '14px 32px',
                fontWeight: 800,
                fontSize: 13,
                letterSpacing: '.03em',
                cursor: 'pointer',
              }}
            >
              Try again →
            </button>
            <Link
              href="/"
              style={{
                background: 'transparent',
                color: '#F2F2F2',
                border: '1px solid rgba(255,255,255,0.13)',
                borderRadius: 100,
                padding: '14px 32px',
                fontSize: 13,
                textDecoration: 'none',
              }}
            >
              Go home
            </Link>
          </div>
        </div>
      </body>
    </html>
  )
}

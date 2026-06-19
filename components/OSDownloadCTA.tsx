'use client'

import { useEffect, useState } from 'react'

const APK_URL =
  'https://github.com/marvinemmy/marcus-vance-network/releases/latest/download/marcus-vance-latest.apk'

type OS = 'android' | 'ios' | 'desktop'

function detectOS(): OS {
  if (typeof navigator === 'undefined') return 'android'
  const ua = navigator.userAgent
  if (/iPad|iPhone|iPod/.test(ua) && !('MSStream' in window)) return 'ios'
  if (/Android/.test(ua)) return 'android'
  return 'desktop'
}

function AndroidIcon() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.523 15.341a.723.723 0 0 1-.723-.724.723.723 0 0 1 .723-.723.723.723 0 0 1 .724.723.723.723 0 0 1-.724.724m-11.046 0a.723.723 0 0 1-.724-.724.723.723 0 0 1 .724-.723.723.723 0 0 1 .723.723.723.723 0 0 1-.723.724m11.405-6.025l1.449-2.509a.301.301 0 0 0-.109-.41.301.301 0 0 0-.412.108l-1.468 2.543A9.09 9.09 0 0 0 12 8.018a9.09 9.09 0 0 0-5.342 1.03L5.19 6.505a.301.301 0 0 0-.412-.108.301.301 0 0 0-.109.41l1.449 2.509C3.533 10.586 1.974 13.106 2 16h20c.026-2.894-1.533-5.414-4.118-6.684z" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
}

function IOSCard() {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard?.writeText(window.location.href).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="os-ios-card glass-card">
      <div className="os-ios-badge">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        iOS DETECTED
      </div>

      <p className="os-ios-title">Available on Android</p>
      <p className="os-ios-msg">
        Marcus Vance is currently an Android-only APK.
        Open this page on your Android device to download instantly.
      </p>

      <button className="os-ios-copy-btn" onClick={handleCopy}>
        {copied ? '✓ Link copied!' : 'Copy link → open on Android'}
      </button>

      <div className="dl-nocc-badge" style={{ marginTop: 4 }}>
        <LockIcon /> No credit card · Free download
      </div>

      <style>{`
        .os-ios-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 16px;
          padding: 36px 40px;
          width: 100%;
          max-width: 480px;
        }
        .os-ios-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: var(--muted);
          border: 1px solid var(--border);
          padding: 5px 12px;
          border-radius: 100px;
        }
        .os-ios-title {
          font-family: var(--H);
          font-size: 24px;
          font-weight: 900;
          letter-spacing: -0.03em;
          color: var(--fg);
          margin: 0;
        }
        .os-ios-msg {
          font-size: 14px;
          color: var(--muted);
          line-height: 1.75;
          max-width: 360px;
          margin: 0;
        }
        .os-ios-copy-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-family: var(--MONO);
          font-size: 11px;
          letter-spacing: .08em;
          text-transform: uppercase;
          color: var(--gold2);
          background: rgba(196,150,58,0.06);
          border: 1px solid rgba(196,150,58,0.3);
          padding: 12px 24px;
          border-radius: 100px;
          cursor: pointer;
          transition: border-color .2s, background .2s;
          width: 100%;
        }
        .os-ios-copy-btn:hover {
          border-color: var(--gold2);
          background: rgba(196,150,58,0.1);
        }
      `}</style>
    </div>
  )
}

export default function OSDownloadCTA() {
  const [os, setOs] = useState<OS>('android')
  useEffect(() => { setOs(detectOS()) }, [])

  if (os === 'ios') return <IOSCard />

  return (
    <div className="dl-card glass-card dl-card--android">
      <div className="dl-card-icon" style={{ color: 'var(--gold2)', width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <AndroidIcon />
      </div>
      <div className="dl-card-platform cat-num">ANDROID</div>
      <div className="dl-card-label">APK Direct Download</div>
      <div className="dl-card-desc">
        {os === 'desktop'
          ? 'Download the APK and transfer it to your Android device, or open this page directly on Android.'
          : 'Download the APK file directly to your Android device. No Play Store required.'}
      </div>
      <a href={APK_URL} className="dl-btn btn-gold" download>
        Download APK ↓
      </a>
      <div className="dl-nocc-badge">
        <LockIcon /> No credit card required
      </div>
      {os === 'desktop' && (
        <p className="os-desktop-note">Android device required to install</p>
      )}
      <style>{`
        .os-desktop-note {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .08em;
          text-transform: uppercase;
          color: var(--muted);
          opacity: .45;
          margin: 0;
        }
      `}</style>
    </div>
  )
}

export function OSBottomCTA() {
  const [os, setOs] = useState<OS>('android')
  const [copied, setCopied] = useState(false)
  useEffect(() => { setOs(detectOS()) }, [])

  if (os === 'ios') {
    const handleCopy = () => {
      navigator.clipboard?.writeText(window.location.href).then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
    }
    return (
      <button
        onClick={handleCopy}
        className="dl-btn"
        style={{ width: 'auto', padding: '16px 40px', border: '1px solid rgba(196,150,58,0.35)', color: 'var(--gold2)', background: 'rgba(196,150,58,0.06)', cursor: 'pointer' }}
      >
        {copied ? '✓ Link copied!' : 'Copy link → open on Android'}
      </button>
    )
  }

  return (
    <a
      href={APK_URL}
      className="dl-btn btn-gold"
      download
      style={{ width: 'auto', padding: '16px 40px' }}
    >
      Download APK ↓
    </a>
  )
}

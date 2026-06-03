'use client'

import { getVisitorId } from '@/lib/tracking/visitor'

// ── Constants ─────────────────────────────────────────────────────────────────

const VC_COOKIE   = '_vc'
const CONV_COOKIE = '_conv'
const MAX_AGE     = 34_128_000 // 13 months in seconds

// ── Types ─────────────────────────────────────────────────────────────────────

type EventType =
  | 'pageview'
  | 'download_click'
  | 'download_complete'
  | 'cta_click'
  | 'session_end'

type LandingVersion = 'a' | 'b' | 'c' | 'd'

type Platform = 'windows' | 'macos' | 'ios' | 'android'

interface TrackPayload {
  eventType:       EventType
  page?:           string
  landingVersion?: string
  metadata?:       Record<string, string | number | boolean>
}

// ── Cookie helpers ────────────────────────────────────────────────────────────

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const m = document.cookie.match(
    new RegExp(`(?:^|;\\s*)${name}=([^;]+)`)
  )
  return m ? decodeURIComponent(m[1]) : null
}

function writeCookie(name: string, value: string, maxAge: number): void {
  if (typeof document === 'undefined') return
  document.cookie = [
    `${name}=${encodeURIComponent(value)}`,
    `Max-Age=${maxAge}`,
    'Path=/',
    'SameSite=Lax',
    'Secure',
  ].join('; ')
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Returns the current visit count from the `_vc` cookie.
 * Returns 0 if the cookie is missing or unparseable.
 */
export function getVisitCount(): number {
  const raw = readCookie(VC_COOKIE)
  if (!raw) return 0
  const n = parseInt(raw, 10)
  return isNaN(n) ? 0 : n
}

/**
 * Computes the landing version from the current `_vc` visit count.
 * Mirrors the middleware rotation logic.
 */
export function getLandingVersion(): LandingVersion {
  const count = getVisitCount()
  if (count <= 1) return 'a'
  if (count === 2) return 'b'
  if (count === 3) return 'c'
  return 'd'
}

/**
 * Sets the `_conv=1` cookie so subsequent visits skip rotation.
 */
export function markConverted(): void {
  writeCookie(CONV_COOKIE, '1', MAX_AGE)
}

/**
 * POSTs a tracking event to `/api/track`.
 * Network errors are silently swallowed — non-fatal.
 */
export async function trackEvent(payload: TrackPayload): Promise<void> {
  try {
    const visitorId = await getVisitorId()
    await fetch('/api/track', {
      method:    'POST',
      headers:   { 'Content-Type': 'application/json' },
      keepalive: true,
      body:      JSON.stringify({ visitorId, ...payload }),
    })
  } catch { /* non-fatal */ }
}

/**
 * Tracks a download click (or completion), then marks the visitor as converted.
 *
 * @param platform       - The target platform of the download.
 * @param landingVersion - Optional landing variant ('a' | 'b' | 'c' | 'd').
 *                         Falls back to the computed version from `_vc` if omitted.
 */
export async function trackDownload(
  platform: Platform,
  landingVersion?: string
): Promise<void> {
  const version = (landingVersion ?? getLandingVersion()) as LandingVersion

  await trackEvent({
    eventType:       'download_click',
    landingVersion:  version,
    metadata:        { platform },
  })

  markConverted()
}

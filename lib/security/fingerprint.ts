'use client'

// Client-side bot / headless detection

export interface HeadlessSignals {
  webdriver:         boolean
  noLanguages:       boolean
  headlessUA:        boolean
  noChrome:          boolean
  phantomPresent:    boolean
  nightmarePresent:  boolean
  noPlugins:         boolean
}

export function detectHeadless(): HeadlessSignals {
  if (typeof window === 'undefined') {
    return {
      webdriver: false, noLanguages: false, headlessUA: false,
      noChrome: false, phantomPresent: false, nightmarePresent: false, noPlugins: false,
    }
  }

  const w = window as unknown as Record<string, unknown>
  const nav = navigator

  return {
    webdriver:        nav.webdriver === true,
    noLanguages:      !nav.languages || nav.languages.length === 0,
    headlessUA:       /HeadlessChrome/i.test(nav.userAgent),
    noChrome:         /Chrome/i.test(nav.userAgent) && !w['chrome'],
    phantomPresent:   Boolean(w['callPhantom'] ?? w['_phantom']),
    nightmarePresent: Boolean(w['__nightmare']),
    noPlugins:        nav.plugins !== undefined && nav.plugins.length === 0,
  }
}

export function isHeadless(): boolean {
  const signals = detectHeadless()
  return Object.values(signals).some(Boolean)
}

/** Build a lightweight browser fingerprint string (not for storage, for session consistency check) */
export function buildFingerprint(): string {
  if (typeof window === 'undefined') return ''
  const parts = [
    navigator.userAgent,
    navigator.language,
    String(screen.width) + 'x' + String(screen.height),
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    String(navigator.hardwareConcurrency ?? 0),
  ]
  return parts.join('|')
}

// Consent Mode v2 — must init BEFORE GTM loads
// Defaults: all denied, waits 2s for CMP update

export type ConsentStatus = 'granted' | 'denied'

export interface ConsentState {
  analytics_storage: ConsentStatus
  ad_storage: ConsentStatus
  ad_user_data: ConsentStatus
  ad_personalization: ConsentStatus
  functionality_storage: ConsentStatus
  personalization_storage: ConsentStatus
}

export const CONSENT_COOKIE   = '_mv_consent'
export const CONSENT_EXPIRY   = 390 // days (~13 months, CNIL max)

export const DEFAULT_DENIED: ConsentState = {
  analytics_storage:    'denied',
  ad_storage:           'denied',
  ad_user_data:         'denied',
  ad_personalization:   'denied',
  functionality_storage:'denied',
  personalization_storage:'denied',
}

export const FULL_GRANTED: ConsentState = {
  analytics_storage:    'granted',
  ad_storage:           'granted',
  ad_user_data:         'granted',
  ad_personalization:   'granted',
  functionality_storage:'granted',
  personalization_storage:'granted',
}

export const ANALYTICS_ONLY: ConsentState = {
  ...DEFAULT_DENIED,
  analytics_storage:    'granted',
  functionality_storage:'granted',
}

function dl(...args: unknown[]) {
  if (typeof window === 'undefined') return
  ;(window as Window & { dataLayer?: unknown[] }).dataLayer =
    (window as Window & { dataLayer?: unknown[] }).dataLayer ?? []
  ;((window as Window & { dataLayer?: unknown[] }).dataLayer as unknown[]).push(args)
}

export function initConsentMode(): void {
  dl('consent', 'default', {
    ...DEFAULT_DENIED,
    wait_for_update: 2000,
    region: ['EEA', 'CH', 'GB'],
  })
  dl('set', 'ads_data_redaction', true)
  dl('set', 'url_passthrough', true)
}

export function updateConsent(state: Partial<ConsentState>): void {
  dl('consent', 'update', state)
  saveConsentCookie(state)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('mv:consentUpdate', { detail: state }))
  }
}

export function getStoredConsent(): Partial<ConsentState> | null {
  if (typeof document === 'undefined') return null
  const m = document.cookie.match(new RegExp(`${CONSENT_COOKIE}=([^;]+)`))
  if (!m) return null
  try { return JSON.parse(decodeURIComponent(m[1])) as Partial<ConsentState> }
  catch { return null }
}

export function restoreConsent(): void {
  const stored = getStoredConsent()
  if (stored) updateConsent(stored)
}

function saveConsentCookie(state: Partial<ConsentState>): void {
  const exp = new Date()
  exp.setDate(exp.getDate() + CONSENT_EXPIRY)
  document.cookie =
    `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(state))};` +
    `expires=${exp.toUTCString()};path=/;SameSite=Lax;Secure`
}

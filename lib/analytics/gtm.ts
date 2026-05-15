import type { DataLayerEvent } from './dataLayer'

declare global {
  interface Window {
    dataLayer: unknown[]
  }
}

export function initGTM(gtmId: string): void {
  if (!gtmId || typeof window === 'undefined') return
  window.dataLayer = window.dataLayer ?? []
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtm.js?id=${gtmId}`
  document.head.appendChild(s)
}

export function pushToDataLayer(event: DataLayerEvent): void {
  if (typeof window === 'undefined') return
  window.dataLayer = window.dataLayer ?? []
  window.dataLayer.push(event)
}

export function resetEcommerce(): void {
  pushToDataLayer({ event: 'ecommerce_reset', ecommerce: null })
}

export function getGTMNoscript(gtmId: string): string {
  return `https://www.googletagmanager.com/ns.html?id=${gtmId}`
}

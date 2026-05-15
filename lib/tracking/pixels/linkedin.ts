// LinkedIn Insight Tag + Conversions API

declare global {
  interface Window {
    _linkedin_partner_id?: string
    _linkedin_data_partner_ids?: string[]
    lintrk?: (cmd: string, params?: Record<string, unknown>) => void
  }
}

const PARTNER_ID = process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID ?? ''

// ── Insight Tag loader ────────────────────────────────────────────────────────

export function loadLinkedInPixel(): void {
  if (typeof window === 'undefined' || !PARTNER_ID || window.lintrk) return

  window._linkedin_partner_id          = PARTNER_ID
  window._linkedin_data_partner_ids    = window._linkedin_data_partner_ids ?? []
  window._linkedin_data_partner_ids.push(PARTNER_ID)

  // Stub
  if (!window.lintrk) {
    const queue: Array<[string, Record<string, unknown> | undefined]> = []
    window.lintrk = (cmd, params) => { queue.push([cmd, params]) }
    const script = document.createElement('script')
    script.type  = 'text/javascript'
    script.async = true
    script.src   = 'https://snap.licdn.com/li.lms-analytics/insight.min.js'
    script.onload = () => {
      queue.forEach(([cmd, params]) => window.lintrk?.(cmd, params))
    }
    document.head.appendChild(script)
  }

  // noscript img tag
  if (!document.getElementById('li-noscript-tag')) {
    const img    = document.createElement('img')
    img.id       = 'li-noscript-tag'
    img.height   = 1
    img.width    = 1
    img.style.display = 'none'
    img.alt      = ''
    img.src      = `https://px.ads.linkedin.com/collect/?pid=${PARTNER_ID}&fmt=gif`
    document.body.appendChild(img)
  }
}

// ── Conversion tracking ───────────────────────────────────────────────────────

export type LinkedInConversionId = string   // numeric string from LinkedIn Ads Manager

export function trackLinkedInConversion(conversionId: LinkedInConversionId): void {
  if (typeof window === 'undefined') return
  window.lintrk?.('track', { conversion_id: parseInt(conversionId, 10) })
}

// ── Lead / purchase events ────────────────────────────────────────────────────

export function trackLinkedInLead(): void {
  if (!PARTNER_ID) return
  // LinkedIn does not have a standard event API separate from conversion tracking
  // Fire via dataLayer for GTM to pick up as LinkedIn Insight event
  if (typeof window !== 'undefined') {
    window.dataLayer?.push({ event: 'linkedin_lead', linkedin_partner_id: PARTNER_ID })
  }
}

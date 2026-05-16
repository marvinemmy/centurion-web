import { NextRequest } from 'next/server'

const APP_HOST  = (process.env.NEXT_PUBLIC_APP_URL ?? 'https://marcusvance.com').replace(/\/$/, '')
const LOCALHOST = 'http://localhost:3000'

const ALLOWED_EVENTS = new Set([
  'PageView', 'ViewContent', 'Lead', 'InitiateCheckout', 'Purchase',
  'CompletePayment', 'CompleteRegistration', 'Contact', 'SubmitForm', 'Subscribe',
])

export function capiGuard(req: NextRequest, eventName?: string): string | null {
  // Validate origin — allow same-site and localhost dev
  const origin  = req.headers.get('origin')  ?? ''
  const referer = req.headers.get('referer') ?? ''

  const allowed =
    origin.startsWith(APP_HOST) ||
    origin.startsWith(LOCALHOST) ||
    referer.startsWith(APP_HOST) ||
    referer.startsWith(LOCALHOST)

  if (!allowed) return 'Forbidden: invalid origin'

  // Validate event name whitelist
  if (eventName && !ALLOWED_EVENTS.has(eventName)) {
    return `Forbidden: unknown event "${eventName}"`
  }

  return null
}

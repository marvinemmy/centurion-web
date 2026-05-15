import { createHmac, timingSafeEqual } from 'crypto'

const SECRET = process.env.REQUEST_SIGNING_SECRET ?? 'dev-secret-change-in-production'
const MAX_AGE_MS = 30_000 // 30 seconds — reject stale requests

export interface SignedToken {
  token:     string
  timestamp: number
}

/** Generate a signed token for an endpoint + session combination */
export function generateToken(endpoint: string, sessionId: string): SignedToken {
  const timestamp = Date.now()
  const payload   = `${endpoint}:${sessionId}:${timestamp}`
  const token     = createHmac('sha256', SECRET).update(payload).digest('hex')
  return { token, timestamp }
}

/** Validate a token from the x-request-signature header */
export function validateToken(
  token:     string,
  timestamp: number,
  endpoint:  string,
  sessionId: string,
): { valid: boolean; reason?: string } {
  // 1. Check token age
  if (Date.now() - timestamp > MAX_AGE_MS) {
    return { valid: false, reason: 'expired' }
  }

  // 2. Recompute expected token
  const payload  = `${endpoint}:${sessionId}:${timestamp}`
  const expected = createHmac('sha256', SECRET).update(payload).digest('hex')

  // 3. Timing-safe comparison
  const tokenBuf    = Buffer.from(token,    'hex')
  const expectedBuf = Buffer.from(expected, 'hex')

  if (tokenBuf.length !== expectedBuf.length) {
    return { valid: false, reason: 'invalid_length' }
  }

  if (!timingSafeEqual(tokenBuf, expectedBuf)) {
    return { valid: false, reason: 'invalid_signature' }
  }

  return { valid: true }
}

/** Parse the x-request-signature header format: `token.timestamp` */
export function parseSignatureHeader(header: string): { token: string; timestamp: number } | null {
  const parts = header.split('.')
  if (parts.length !== 2) return null
  const [token, tsStr] = parts
  const timestamp = parseInt(tsStr ?? '', 10)
  if (!token || isNaN(timestamp)) return null
  return { token, timestamp }
}

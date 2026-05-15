// Customer Match — sync email/phone lists to Google Ads, Meta, TikTok
// Called by /api/audiences/sync (cron, hourly)
// Requires: GOOGLE_ADS_* + META_CAPI_* + TIKTOK_EVENTS_TOKEN env vars

const GOOGLE_DEVELOPER_TOKEN = process.env.GOOGLE_ADS_DEVELOPER_TOKEN ?? ''
const GOOGLE_CUSTOMER_ID     = process.env.GOOGLE_ADS_CUSTOMER_ID?.replace(/-/g, '') ?? ''
const GOOGLE_REFRESH_TOKEN   = process.env.GOOGLE_ADS_REFRESH_TOKEN ?? ''
const GOOGLE_CLIENT_ID       = process.env.GOOGLE_CLIENT_ID ?? ''
const GOOGLE_CLIENT_SECRET   = process.env.GOOGLE_CLIENT_SECRET ?? ''
const META_TOKEN             = process.env.META_CAPI_TOKEN ?? ''
const META_AD_ACCOUNT        = process.env.META_AD_ACCOUNT_ID ?? ''

async function sha256(value: string): Promise<string> {
  const buf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(value.trim().toLowerCase())
  )
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

// ── Segment definitions ───────────────────────────────────────────────────────

export type SegmentName =
  | 'all_with_email'
  | 'visited_7d'
  | 'visited_30d'
  | 'visited_90d'
  | 'purchasers_30d'
  | 'purchasers_180d'
  | 'high_value'

export interface VisitorRow {
  visitor_id:   string
  email_hashed: string | null
  phone_hashed: string | null
  last_seen_at: string
  total_pageviews: number
  purchased:    boolean
}

// ── Google Ads Customer Match ─────────────────────────────────────────────────

async function getGoogleAccessToken(): Promise<string> {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method:  'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type:    'refresh_token',
      client_id:     GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      refresh_token: GOOGLE_REFRESH_TOKEN,
    }),
  })
  const data = await res.json() as { access_token?: string }
  return data.access_token ?? ''
}

export async function syncGoogleCustomerMatch(
  listId:   string,
  visitors: VisitorRow[],
): Promise<void> {
  if (!GOOGLE_DEVELOPER_TOKEN || !GOOGLE_CUSTOMER_ID) return

  const token  = await getGoogleAccessToken()
  if (!token) return

  const members = visitors
    .filter(v => v.email_hashed)
    .map(v => ({
      hashedEmail:       v.email_hashed,
      ...(v.phone_hashed ? { hashedPhoneNumber: v.phone_hashed } : {}),
    }))

  if (!members.length) return

  // Create offline user data job
  const createRes = await fetch(
    `https://googleads.googleapis.com/v16/customers/${GOOGLE_CUSTOMER_ID}/offlineUserDataJobs`,
    {
      method:  'POST',
      headers: {
        'Authorization':   `Bearer ${token}`,
        'developer-token': GOOGLE_DEVELOPER_TOKEN,
        'Content-Type':    'application/json',
      },
      body: JSON.stringify({
        job: {
          type:              'CUSTOMER_MATCH_USER_LIST',
          customerMatchUserListMetadata: {
            userList: `customers/${GOOGLE_CUSTOMER_ID}/userLists/${listId}`,
          },
        },
      }),
    }
  )
  const { resourceName } = await createRes.json() as { resourceName?: string }
  if (!resourceName) return

  // Add members
  await fetch(
    `https://googleads.googleapis.com/v16/${resourceName}:addOperations`,
    {
      method:  'POST',
      headers: {
        'Authorization':   `Bearer ${token}`,
        'developer-token': GOOGLE_DEVELOPER_TOKEN,
        'Content-Type':    'application/json',
      },
      body: JSON.stringify({
        operations: members.map(m => ({
          create: { userIdentifiers: [m] },
        })),
      }),
    }
  )

  // Run the job
  await fetch(
    `https://googleads.googleapis.com/v16/${resourceName}:run`,
    {
      method:  'POST',
      headers: {
        'Authorization':   `Bearer ${token}`,
        'developer-token': GOOGLE_DEVELOPER_TOKEN,
        'Content-Type':    'application/json',
      },
      body: '{}',
    }
  )
}

// ── Meta Custom Audience ──────────────────────────────────────────────────────

export async function syncMetaCustomAudience(
  audienceId: string,
  visitors:   VisitorRow[],
): Promise<void> {
  if (!META_TOKEN || !META_AD_ACCOUNT) return

  const rows = visitors.filter(v => v.email_hashed)
  if (!rows.length) return

  // Meta expects SHA-256 of normalised email (already hashed in DB)
  const schema  = ['EMAIL_SHA256']
  const data    = rows.map(v => [v.email_hashed as string])

  await fetch(
    `https://graph.facebook.com/v19.0/${audienceId}/users`,
    {
      method:  'POST',
      headers: {
        'Authorization': `Bearer ${META_TOKEN}`,
        'Content-Type':  'application/json',
      },
      body: JSON.stringify({ schema, data }),
    }
  )
}

// ── Engagement score helper ───────────────────────────────────────────────────

export function computeEngagementScore(
  pageViews:     number,
  totalTimeS:    number,
  viewedPricing: boolean,
  initiatedCO:   boolean,
): number {
  let score = 0
  score += Math.min(pageViews * 5, 35)          // up to 35 pts from page views
  score += Math.min(Math.floor(totalTimeS / 30), 25) // 1pt per 30s up to 25
  if (viewedPricing) score += 20
  if (initiatedCO)   score += 20
  return Math.min(score, 100)
}

export function getIntentLevel(
  score:         number,
  viewedPricing: boolean,
  initiatedCO:   boolean,
): 'low' | 'medium' | 'high' | 'hot' {
  if (initiatedCO)       return 'hot'
  if (viewedPricing)     return 'high'
  if (score >= 60)       return 'high'
  if (score >= 30)       return 'medium'
  return 'low'
}

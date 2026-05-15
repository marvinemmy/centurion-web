// Rate limiting for invitation sends — enforced server-side via DB count
// Limits: 20/hour and 50/day per user (configurable via env)

import { createClient } from '@/lib/supabase/server'

const LIMIT_HOUR = parseInt(process.env.INVITE_RATE_LIMIT_PER_USER_HOUR ?? '20', 10)
const LIMIT_DAY  = parseInt(process.env.INVITE_RATE_LIMIT_PER_USER_DAY  ?? '50', 10)

export interface RateLimitResult {
  allowed:    boolean
  sentHour:   number
  sentDay:    number
  remaining:  number
  resetInMs:  number
}

export async function checkInviteRateLimit(userId: string): Promise<RateLimitResult> {
  const supabase  = await createClient()
  const now       = new Date()
  const hourAgo   = new Date(now.getTime() - 60 * 60 * 1000).toISOString()
  const dayAgo    = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString()

  const [{ count: countHour }, { count: countDay }] = await Promise.all([
    supabase
      .from('invitations_sent')
      .select('id', { count: 'exact', head: true })
      .eq('sender_user_id', userId)
      .gte('created_at', hourAgo)
      .then(r => ({ count: (r.count ?? 0) as number })),
    supabase
      .from('invitations_sent')
      .select('id', { count: 'exact', head: true })
      .eq('sender_user_id', userId)
      .gte('created_at', dayAgo)
      .then(r => ({ count: (r.count ?? 0) as number })),
  ])

  const hitHour = countHour >= LIMIT_HOUR
  const hitDay  = countDay  >= LIMIT_DAY
  const allowed = !hitHour && !hitDay

  const nextResetMs = hitHour
    ? 60 * 60 * 1000 - (now.getTime() - new Date(hourAgo).getTime())
    : 24 * 60 * 60 * 1000 - (now.getTime() - new Date(dayAgo).getTime())

  return {
    allowed,
    sentHour:  countHour,
    sentDay:   countDay,
    remaining: Math.max(0, Math.min(LIMIT_HOUR - countHour, LIMIT_DAY - countDay)),
    resetInMs: nextResetMs,
  }
}

// Check if a specific email hash is already in the blocklist
export async function isBlocked(emailHashed: string): Promise<boolean> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('invitation_recipients_blocklist')
    .select('email_hashed')
    .eq('email_hashed', emailHashed)
    .maybeSingle()
  return data !== null
}

// Check if user already sent to this email
export async function alreadySent(userId: string, emailHashed: string): Promise<boolean> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('invitations_sent')
    .select('id')
    .eq('sender_user_id', userId)
    .eq('recipient_email_hashed', emailHashed)
    .maybeSingle()
  return data !== null
}

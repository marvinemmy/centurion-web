import { NextRequest, NextResponse } from 'next/server'
import { createClient }              from '@/lib/supabase/server'
import { checkInviteRateLimit, isBlocked, alreadySent } from '@/lib/referral/rateLimit'
import { sendBatch }                 from '@/lib/referral/email'

async function sha256(value: string): Promise<string> {
  const buf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(value.trim().toLowerCase())
  )
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
}

export interface InviteContact {
  email:      string
  firstName?: string
}

interface InviteBody {
  contacts:   InviteContact[]
  confirmed:  boolean   // explicit user confirmation required
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let body: InviteBody
  try { body = (await req.json()) as InviteBody }
  catch { return NextResponse.json({ error: 'Invalid body' }, { status: 400 }) }

  // Require explicit confirmation from user
  if (!body.confirmed) {
    return NextResponse.json({ error: 'User confirmation required before sending.' }, { status: 400 })
  }

  // Validate contacts
  const contacts = (body.contacts ?? []).filter(
    c => c.email && isValidEmail(c.email)
  ).slice(0, 50) // hard cap per request

  if (!contacts.length) {
    return NextResponse.json({ error: 'No valid emails provided.' }, { status: 400 })
  }

  // Rate limit check
  const rateCheck = await checkInviteRateLimit(user.id)
  if (!rateCheck.allowed) {
    return NextResponse.json({
      error:    `Rate limit reached. You can send ${rateCheck.remaining} more invitations. Resets in ${Math.ceil(rateCheck.resetInMs / 60000)} minutes.`,
      rateLimit: rateCheck,
    }, { status: 429 })
  }

  // Limit batch to remaining allowance
  const allowedBatch = contacts.slice(0, rateCheck.remaining)

  // Get user's referral code and profile
  const [codeRes, profileRes] = await Promise.all([
    supabase
      .from('referral_codes')
      .select('id, slug')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle(),
    supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .maybeSingle(),
  ])

  if (!codeRes.data) {
    return NextResponse.json({ error: 'No active referral code. Please visit the affiliate dashboard first.' }, { status: 400 })
  }

  const APP_URL    = process.env.NEXT_PUBLIC_APP_URL ?? 'https://marcusvance.com'
  const referralUrl = `${APP_URL}/r/${codeRes.data.slug as string}`
  const senderName = (profileRes.data?.full_name as string | null) ?? 'A friend'

  type SendItem = {
    contact:        InviteContact
    emailHashed:    string
    invitationId:   string
    skip:           boolean
    skipReason?:    string
  }

  // Pre-check blocklist + already-sent for all contacts
  const items: SendItem[] = await Promise.all(
    allowedBatch.map(async contact => {
      const emailHashed = await sha256(contact.email)
      const [blocked, sent] = await Promise.all([
        isBlocked(emailHashed),
        alreadySent(user.id, emailHashed),
      ])
      return { contact, emailHashed, invitationId: '', skip: blocked || sent, skipReason: blocked ? 'blocked' : sent ? 'already_sent' : undefined }
    })
  )

  // Create invitation rows for non-skipped contacts
  const toSend = items.filter(i => !i.skip)

  if (!toSend.length) {
    return NextResponse.json({
      sent:    0,
      skipped: items.length,
      details: items.map(i => ({ email: '[redacted]', skipped: true, reason: i.skipReason })),
    })
  }

  // Bulk insert invitation rows (queued status)
  const { data: insertedRows } = await supabase
    .from('invitations_sent')
    .insert(
      toSend.map(i => ({
        sender_user_id:        user.id,
        referral_code_id:      codeRes.data!.id,
        recipient_email_hashed: i.emailHashed,
        recipient_first_name:  i.contact.firstName ?? null,
        channel:               'email',
        delivery_status:       'queued',
      }))
    )
    .select('id')

  // Assign invitation IDs back to items
  toSend.forEach((item, idx) => {
    item.invitationId = (insertedRows?.[idx]?.id as string | undefined) ?? ''
  })

  // Send emails with per-item unsubscribe tokens
  const results = await sendBatch(
    toSend.map(i => ({
      to:           i.contact.email,
      firstName:    i.contact.firstName,
      senderName,
      referralUrl,
      invitationId: i.invitationId,
      senderEmail:  user.email ?? '',
    }))
  )

  // Update delivery statuses
  await Promise.all(
    results.map(async (r, idx) => {
      const id = toSend[idx].invitationId
      if (!id) return
      return supabase
        .from('invitations_sent')
        .update({
          delivery_status: r.ok ? 'sent' : 'bounced',
          message_id:      r.messageId ?? null,
          sent_at:         r.ok ? new Date().toISOString() : null,
        })
        .eq('id', id)
    })
  )

  const sentCount    = results.filter(r => r.ok).length
  const failedCount  = results.filter(r => !r.ok).length
  const skippedCount = items.filter(i => i.skip).length

  return NextResponse.json({
    sent:    sentCount,
    failed:  failedCount,
    skipped: skippedCount,
    remaining: rateCheck.remaining - sentCount,
  })
}

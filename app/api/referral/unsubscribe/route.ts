import { NextRequest, NextResponse } from 'next/server'
import { createClient }              from '@/lib/supabase/server'

// One-click unsubscribe — RFC 8058 compliant
// Called from the unsubscribe link in invitation emails
// Link format: /api/referral/unsubscribe?token={invitationId}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const token = req.nextUrl.searchParams.get('token')
  if (!token) {
    return new NextResponse('Missing token', { status: 400 })
  }

  const supabase = await createClient()

  // Fetch the invitation to get the recipient email hash
  const { data: invitation } = await supabase
    .from('invitations_sent')
    .select('id, recipient_email_hashed, delivery_status')
    .eq('id', token)
    .maybeSingle()

  if (!invitation) {
    // Silently succeed — don't expose whether token is valid
    return new NextResponse(unsubscribeHtml('You have been unsubscribed.'), {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    })
  }

  // Update invitation status
  await supabase
    .from('invitations_sent')
    .update({ delivery_status: 'unsubscribed' })
    .eq('id', token)

  // Add to blocklist (idempotent)
  await supabase
    .from('invitation_recipients_blocklist')
    .upsert({
      email_hashed: invitation.recipient_email_hashed as string,
      reason:       'unsubscribed',
    }, { onConflict: 'email_hashed' })

  return new NextResponse(unsubscribeHtml('You have been successfully unsubscribed. You will no longer receive referral emails from Marcus Vance.'), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}

// RFC 8058: also support POST for list-unsubscribe-post header
export async function POST(req: NextRequest): Promise<NextResponse> {
  return GET(req)
}

function unsubscribeHtml(message: string): string {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Unsubscribed</title><style>body{background:#050609;color:#f2f2f2;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px}.card{max-width:480px;text-align:center;padding:48px 32px;border:1px solid #222;border-radius:16px}h1{font-size:28px;font-weight:900;letter-spacing:-0.04em;margin-bottom:16px}p{color:#797d82;font-size:15px;line-height:1.7}a{color:#E8B84B;text-decoration:none}</style></head><body><div class="card"><h1>Unsubscribed.</h1><p>${message}</p><p style="margin-top:24px"><a href="https://marcusvance.com">Return to Marcus Vance →</a></p></div></body></html>`
}

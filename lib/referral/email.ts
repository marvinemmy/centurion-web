// Transactional invitation emails via Resend
// GDPR/CAN-SPAM compliant:
// - Sender = marcusvance.com domain (no identity spoofing)
// - Reply-To = inviter's email (personalisation)
// - One-click unsubscribe header (RFC 8058)
// - Unsubscribe link in every email body
// - Explicit commercial purpose stated

const RESEND_API_KEY  = process.env.RESEND_API_KEY    ?? ''
const FROM            = process.env.MAILER_FROM        ?? 'invitations@marcusvance.com'
const REPLY_TO_FB     = process.env.MAILER_REPLY_TO_FALLBACK ?? 'support@marcusvance.com'
const APP_URL         = process.env.NEXT_PUBLIC_APP_URL ?? 'https://marcusvance.com'
const DELAY_MS        = parseInt(process.env.INVITE_DELAY_BETWEEN_SENDS_MS ?? '2000', 10)

export interface SendInviteParams {
  to:              string          // plain email (not stored after send)
  firstName?:      string
  senderName:      string
  referralUrl:     string          // https://marcusvance.com/r/slug
  invitationId:    string          // for unsubscribe token
  senderEmail:     string          // reply-to
}

export interface SendResult {
  ok:        boolean
  messageId?: string
  error?:    string
}

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export async function sendInviteEmail(params: SendInviteParams): Promise<SendResult> {
  if (!RESEND_API_KEY) return { ok: false, error: 'Resend not configured' }

  const unsubscribeUrl = `${APP_URL}/api/referral/unsubscribe?token=${params.invitationId}`
  const greeting       = params.firstName ? `Hi ${params.firstName},` : 'Hi,'

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>You've been invited to Marcus Vance</title>
<style>
  body{background:#050609;color:#f2f2f2;font-family:system-ui,-apple-system,sans-serif;margin:0;padding:0}
  .wrapper{max-width:560px;margin:0 auto;padding:48px 24px}
  .logo{font-weight:900;font-size:18px;letter-spacing:-0.04em;margin-bottom:40px;color:#f2f2f2}
  h1{font-size:28px;font-weight:900;letter-spacing:-0.04em;line-height:1.1;margin:0 0 16px}
  p{color:#797d82;font-size:15px;line-height:1.75;margin:0 0 20px}
  .btn{display:inline-block;background:linear-gradient(135deg,#C4963A,#E8B84B);color:#000;font-weight:800;font-size:14px;padding:14px 32px;border-radius:100px;text-decoration:none;letter-spacing:.02em}
  .divider{border:none;border-top:1px solid #1a1c20;margin:32px 0}
  .footer{font-size:11px;color:#3a3d42;line-height:1.7}
  .footer a{color:#3a3d42}
  .disclosure{font-size:12px;color:#555;border-top:1px solid #1a1c20;margin-top:32px;padding-top:20px;line-height:1.7}
</style>
</head>
<body>
<div class="wrapper">
  <div class="logo">MARCUS VANCE</div>
  <h1>${params.senderName} thinks<br>you should see this.</h1>
  <p>${greeting}</p>
  <p>${params.senderName} recommends Marcus Vance — 1,000+ premium courses on digital marketing, funnels, and online business. Used by 12,400+ entrepreneurs.</p>
  <p>
    <a href="${params.referralUrl}" class="btn">Explore Marcus Vance →</a>
  </p>
  <hr class="divider">
  <div class="disclosure">
    <strong>Why are you receiving this?</strong><br>
    ${params.senderName} selected your email address personally and chose to send you this recommendation.
    You will <strong>not</strong> receive further emails from this program unless you sign up for Marcus Vance.
    <br><br>
    This email was sent on behalf of <strong>${params.senderName}</strong> via the Marcus Vance affiliate referral programme.
    The sender is Lucky North Star LLC · marcusvance.com.
  </div>
  <div class="footer" style="margin-top:24px">
    <a href="${unsubscribeUrl}">Unsubscribe</a> ·
    <a href="${APP_URL}/privacy">Privacy Policy</a> ·
    <a href="${APP_URL}/terms">Terms of Service</a>
    <br>Lucky North Star LLC · marcusvance.com
  </div>
</div>
</body>
</html>`

  const text = `${greeting}\n\n${params.senderName} recommends Marcus Vance — 1,000+ premium courses on digital marketing, funnels, and online business.\n\nExplore: ${params.referralUrl}\n\n---\nYou received this because ${params.senderName} personally selected your email. You will not receive further emails.\nUnsubscribe: ${unsubscribeUrl}`

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method:  'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type':  'application/json',
      },
      body: JSON.stringify({
        from:       FROM,
        to:         [params.to],
        reply_to:   params.senderEmail || REPLY_TO_FB,
        subject:    `${params.senderName} recommends Marcus Vance`,
        html,
        text,
        headers: {
          'List-Unsubscribe':      `<${unsubscribeUrl}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        },
      }),
    })

    const data = await res.json() as { id?: string; name?: string; message?: string }

    if (!res.ok) {
      return { ok: false, error: data.message ?? 'Resend error' }
    }
    return { ok: true, messageId: data.id }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'unknown' }
  }
}

// Batch send with delay between sends (anti-spam)
export async function sendBatch(
  items: SendInviteParams[],
  onProgress?: (i: number, total: number, result: SendResult) => void,
): Promise<SendResult[]> {
  const results: SendResult[] = []
  for (let i = 0; i < items.length; i++) {
    const result = await sendInviteEmail(items[i])
    results.push(result)
    onProgress?.(i + 1, items.length, result)
    if (i < items.length - 1) await sleep(DELAY_MS)
  }
  return results
}

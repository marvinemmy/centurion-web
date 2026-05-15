import { NextRequest, NextResponse } from 'next/server'
import { createClient }              from '@/lib/supabase/server'

interface ApplyBody {
  name:     string
  email:    string
  website?: string
  audience: string
  plan:     string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: ApplyBody
  try { body = await req.json() as ApplyBody }
  catch { return NextResponse.json({ error: 'Invalid body' }, { status: 400 }) }

  const { name, email, audience, plan } = body
  if (!name?.trim() || !email?.trim() || !audience?.trim() || !plan?.trim()) {
    return NextResponse.json({ error: 'All required fields must be filled.' }, { status: 400 })
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'Invalid email address.' }, { status: 400 })
  }

  const supabase = await createClient()

  // Check for duplicate application
  const { data: existing } = await supabase
    .from('affiliate_applications')
    .select('id, status')
    .eq('email', email.trim().toLowerCase())
    .maybeSingle()

  if (existing) {
    const msg = existing.status === 'approved'
      ? 'This email already has an approved affiliate account. Log in to access your dashboard.'
      : 'An application with this email is already under review. We will contact you within 48 hours.'
    return NextResponse.json({ error: msg }, { status: 409 })
  }

  const { error: insertError } = await supabase
    .from('affiliate_applications')
    .insert({
      name:     body.name.trim(),
      email:    email.trim().toLowerCase(),
      website:  body.website?.trim() || null,
      audience: body.audience.trim(),
      plan:     body.plan.trim(),
      status:   'pending',
    })

  if (insertError) {
    // If table doesn't exist yet, fail gracefully
    console.error('affiliate_applications insert error:', insertError.message)
    return NextResponse.json({ error: 'Submission failed. Please try again or contact us directly.' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}

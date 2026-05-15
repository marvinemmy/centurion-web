import { NextRequest, NextResponse } from 'next/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

// Normalise phone: keep digits + leading +
function normalisePhone(raw: string): string {
  return raw.trim().replace(/[\s\-().]/g, '')
}

// Basic E.164-ish validation — starts with + and 7-15 digits
function validPhone(p: string): boolean {
  return /^\+?[1-9]\d{6,14}$/.test(p)
}

export async function POST(req: NextRequest) {
  const { fullName, email, password, phoneNumber } = await req.json()

  if (!fullName || !email || !password || !phoneNumber) {
    return NextResponse.json({ error: 'All fields are required.' }, { status: 400 })
  }
  if (password.length < 8) {
    return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 })
  }

  const phone = normalisePhone(phoneNumber)
  if (!validPhone(phone)) {
    return NextResponse.json({ error: 'Enter a valid phone number including country code (e.g. +1 555 000 0000).' }, { status: 400 })
  }

  const service = createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  // ── Phone uniqueness check ────────────────────────────────────────────────
  const { data: phoneExists } = await service
    .from('profiles')
    .select('id')
    .eq('phone_number', phone)
    .limit(1)
    .single()

  if (phoneExists) {
    return NextResponse.json({
      error: 'An account is already registered with this phone number. Each phone number may only be linked to one account.',
    }, { status: 409 })
  }

  // ── Duplicate name soft check (flag, don't block — homophones allowed) ───
  const { data: nameMatches } = await service
    .from('profiles')
    .select('id')
    .ilike('full_name', fullName.trim())
    .limit(1)

  const nameDuplicateFlag = (nameMatches?.length ?? 0) > 0

  // ── Create Supabase auth user ─────────────────────────────────────────────
  const { data: authData, error: authError } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: false,   // triggers confirmation email
    user_metadata: { full_name: fullName.trim() },
  })

  if (authError) {
    const msg = authError.message.toLowerCase()
    if (msg.includes('already registered') || msg.includes('already exists')) {
      return NextResponse.json({
        error: 'An account with this email already exists.',
      }, { status: 409 })
    }
    return NextResponse.json({ error: 'Unable to create account. Please try again.' }, { status: 500 })
  }

  // ── Store phone + flag on profile (handle_new_user trigger already created the row) ──
  await service
    .from('profiles')
    .update({
      phone_number:        phone,
      name_duplicate_flag: nameDuplicateFlag,
      full_name:           fullName.trim(),
    })
    .eq('id', authData.user.id)

  // Send confirmation email via standard Supabase flow
  const supabase = await createClient()
  await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } })

  return NextResponse.json({ ok: true })
}

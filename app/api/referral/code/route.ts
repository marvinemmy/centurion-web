import { NextRequest, NextResponse } from 'next/server'
import { createClient }              from '@/lib/supabase/server'
import { generateSlug, isValidCustomSlug } from '@/lib/referral/slug'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://marcusvance.com'

// GET — return current user's referral code (or create one)
export async function GET(): Promise<NextResponse> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: existing } = await supabase
    .from('referral_codes')
    .select('id, slug, is_active, created_at')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle()

  if (existing) {
    return NextResponse.json({
      ...existing,
      url: `${APP_URL}/r/${existing.slug}`,
    })
  }

  // Create new slug from user's name
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .maybeSingle()

  const firstName = (profile?.full_name as string | null)?.split(' ')[0] ?? 'user'
  let   slug      = generateSlug(firstName)
  let   attempts  = 0

  // Ensure uniqueness
  while (attempts < 10) {
    const { data: clash } = await supabase
      .from('referral_codes')
      .select('id')
      .eq('slug', slug)
      .maybeSingle()
    if (!clash) break
    slug = generateSlug(firstName)
    attempts++
  }

  const { data: created, error } = await supabase
    .from('referral_codes')
    .insert({ user_id: user.id, slug })
    .select('id, slug, is_active, created_at')
    .single()

  if (error) return NextResponse.json({ error: 'Failed to create code' }, { status: 500 })

  return NextResponse.json({ ...created, url: `${APP_URL}/r/${created.slug}` })
}

// PATCH — allow user to customise their slug
export async function PATCH(req: NextRequest): Promise<NextResponse> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { slug } = (await req.json()) as { slug?: string }
  if (!slug || !isValidCustomSlug(slug)) {
    return NextResponse.json({ error: 'Invalid slug format. Use lowercase letters, numbers, hyphens (4–40 chars).' }, { status: 400 })
  }

  // Check availability
  const { data: clash } = await supabase
    .from('referral_codes')
    .select('id, user_id')
    .eq('slug', slug)
    .maybeSingle()

  if (clash && clash.user_id !== user.id) {
    return NextResponse.json({ error: 'This slug is already taken.' }, { status: 409 })
  }

  const { data: updated, error } = await supabase
    .from('referral_codes')
    .update({ slug, updated_at: new Date().toISOString() })
    .eq('user_id', user.id)
    .select('id, slug')
    .single()

  if (error) return NextResponse.json({ error: 'Update failed' }, { status: 500 })

  return NextResponse.json({ ...updated, url: `${APP_URL}/r/${updated.slug}` })
}

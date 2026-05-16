import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { slug, rating, review } = await req.json() as { slug?: string; rating?: number; review?: string }
  if (!slug || !rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
  }

  const { error } = await supabase.from('course_ratings').upsert(
    { user_id: user.id, course_slug: slug, rating, review: review?.trim() || null, updated_at: new Date().toISOString() },
    { onConflict: 'user_id,course_slug' }
  )

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true, rating, review })
}

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug')
  if (!slug) return NextResponse.json({ error: 'Missing slug' }, { status: 400 })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ rating: null, review: null })

  const { data } = await supabase
    .from('course_ratings')
    .select('rating, review')
    .eq('user_id', user.id)
    .eq('course_slug', slug)
    .maybeSingle()

  return NextResponse.json({ rating: data?.rating ?? null, review: data?.review ?? null })
}

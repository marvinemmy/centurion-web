import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { slug } = await req.json() as { slug: string }
  if (!slug) return NextResponse.json({ error: 'Missing slug' }, { status: 400 })

  // Check if already favorited
  const { data: existing } = await supabase
    .from('course_favorites')
    .select('id')
    .eq('user_id', user.id)
    .eq('course_slug', slug)
    .maybeSingle()

  if (existing) {
    await supabase.from('course_favorites').delete().eq('id', existing.id)
    return NextResponse.json({ favorited: false })
  } else {
    await supabase.from('course_favorites').insert({ user_id: user.id, course_slug: slug })
    return NextResponse.json({ favorited: true })
  }
}

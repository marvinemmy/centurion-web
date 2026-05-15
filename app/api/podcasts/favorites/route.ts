import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json([], { status: 401 })

  const { data } = await supabase
    .from('podcast_favorites')
    .select('series_title')
    .eq('user_id', user.id)

  return NextResponse.json((data ?? []).map((f: { series_title: string }) => f.series_title))
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { seriesTitle } = await req.json()
  if (!seriesTitle) return NextResponse.json({ error: 'Missing seriesTitle' }, { status: 400 })

  const { data: existing } = await supabase
    .from('podcast_favorites')
    .select('id')
    .eq('user_id', user.id)
    .eq('series_title', seriesTitle)
    .single()

  if (existing) {
    await supabase
      .from('podcast_favorites')
      .delete()
      .eq('user_id', user.id)
      .eq('series_title', seriesTitle)
    return NextResponse.json({ action: 'removed' })
  }

  await supabase
    .from('podcast_favorites')
    .insert({ user_id: user.id, series_title: seriesTitle })
  return NextResponse.json({ action: 'added' })
}

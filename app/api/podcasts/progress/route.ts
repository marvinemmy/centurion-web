import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { episodeSlug, seriesTitle, completed, progressSec } = await req.json()
  if (!episodeSlug || !seriesTitle) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

  const { error } = await supabase
    .from('podcast_episode_progress')
    .upsert(
      {
        user_id:      user.id,
        episode_slug: episodeSlug,
        series_title: seriesTitle,
        completed:    completed    ?? false,
        progress_sec: progressSec ?? 0,
        last_played:  new Date().toISOString(),
      },
      { onConflict: 'user_id,episode_slug' },
    )

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

import { NextResponse } from 'next/server'
import { getAllPodcastSeries } from '@/lib/podcasts'
import { getSiteStats } from '@/lib/site-stats'

export const dynamic = 'force-dynamic'

export async function GET() {
  let series: unknown = null
  let seriesError: unknown = null
  let stats: unknown = null
  let statsError: unknown = null

  try {
    series = await getAllPodcastSeries()
  } catch (e) {
    seriesError = String(e)
  }

  try {
    stats = await getSiteStats()
  } catch (e) {
    statsError = String(e)
  }

  const s = series as { series_title: string; episode_count: number }[] | null

  return NextResponse.json({
    series_count: s?.length ?? 0,
    series_sample: s?.slice(0, 3).map(x => ({ title: x.series_title, eps: x.episode_count })),
    series_error: seriesError,
    stats_course_count: (stats as { courseCount?: number } | null)?.courseCount,
    stats_error: statsError,
    env: {
      supabase_url_len: (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').length,
      anon_key_len: (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '').length,
      service_key_len: (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').length,
    },
  })
}

import { createClient } from '@supabase/supabase-js'
import { unstable_cache } from 'next/cache'

function getClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  // Use service role if available (bypasses RLS), otherwise fall back to anon key
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  return createClient(url, key, { auth: { persistSession: false } })
}

export interface Podcast {
  id: string
  slug: string
  series_title: string
  episode_number: number
  episode_title: string
  description: string | null
  duration_sec: number | null
  audio_url: string
  artwork_url: string | null
  category: string | null
  published_at: string
}

export interface PodcastSeries {
  series_title: string
  slug_prefix: string
  artwork_url: string | null
  category: string | null
  episode_count: number
  episodes: Podcast[]
}

export const getAllPodcastSeries = unstable_cache(
  async (): Promise<PodcastSeries[]> => {
    const supabase = getClient()
    const { data, error } = await supabase
      .from('podcasts')
      .select('*')
      .order('series_title', { ascending: true })
      .order('episode_number', { ascending: true })

    if (error || !data) return []

    const map = new Map<string, PodcastSeries>()
    for (const ep of data as Podcast[]) {
      if (!map.has(ep.series_title)) {
        const slugPrefix = ep.slug.replace(/-ep\d+$/, '')
        map.set(ep.series_title, {
          series_title: ep.series_title,
          slug_prefix: slugPrefix,
          artwork_url: ep.artwork_url,
          category: ep.category,
          episode_count: 0,
          episodes: [],
        })
      }
      const series = map.get(ep.series_title)!
      series.episodes.push(ep)
      series.episode_count++
    }

    return Array.from(map.values())
  },
  ['podcasts-series'],
  { revalidate: 3600, tags: ['podcasts'] }
)

export const getPodcastEpisode = unstable_cache(
  async (slug: string): Promise<Podcast | null> => {
    const supabase = getClient()
    const { data, error } = await supabase
      .from('podcasts')
      .select('*')
      .eq('slug', slug)
      .single()
    if (error || !data) return null
    return data as Podcast
  },
  ['podcast-episode'],
  { revalidate: 3600, tags: ['podcasts'] }
)

export const getSeriesEpisodes = unstable_cache(
  async (seriesTitle: string): Promise<Podcast[]> => {
    const supabase = getClient()
    const { data, error } = await supabase
      .from('podcasts')
      .select('*')
      .eq('series_title', seriesTitle)
      .order('episode_number', { ascending: true })
    if (error || !data) return []
    return data as Podcast[]
  },
  ['podcast-series-episodes'],
  { revalidate: 3600, tags: ['podcasts'] }
)

export function formatDuration(sec: number | null): string {
  if (!sec) return ''
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

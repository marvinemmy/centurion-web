import { unstable_cache } from 'next/cache'

const CDN_URL = 'https://cdn.jsdelivr.net/gh/marvinemmy/mv-podcast-audio@main/podcasts.json'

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

async function fetchAllEpisodes(): Promise<Podcast[]> {
  const res = await fetch(CDN_URL, { next: { revalidate: 3600 } })
  if (!res.ok) return []
  return res.json()
}

async function _getAllPodcastSeries(): Promise<PodcastSeries[]> {
  const data = await fetchAllEpisodes()
  const map = new Map<string, PodcastSeries>()
  for (const ep of data) {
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
}

export const getAllPodcastSeries = unstable_cache(
  _getAllPodcastSeries,
  ['podcast-series-all'],
  { revalidate: 3600, tags: ['podcasts'] }
)

export const getPodcastEpisode = unstable_cache(
  async (slug: string): Promise<Podcast | null> => {
    const data = await fetchAllEpisodes()
    return data.find(ep => ep.slug === slug) ?? null
  },
  ['podcast-episode'],
  { revalidate: 3600, tags: ['podcasts'] }
)

export const getSeriesEpisodes = unstable_cache(
  async (seriesTitle: string): Promise<Podcast[]> => {
    const data = await fetchAllEpisodes()
    return data
      .filter(ep => ep.series_title === seriesTitle)
      .sort((a, b) => a.episode_number - b.episode_number)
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

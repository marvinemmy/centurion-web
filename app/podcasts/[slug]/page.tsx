import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getPodcastEpisode, getSeriesEpisodes } from '@/lib/podcasts'
import PodcastPlayer from '@/components/PodcastPlayer'

interface Props { params: Promise<{ slug: string }> }

export const revalidate = 3600

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const ep = await getPodcastEpisode(slug).catch(() => null)
  if (!ep) return { title: 'Podcast — Marcus Vance' }
  return {
    title:       `${ep.episode_title} — ${ep.series_title} | Marcus Vance`,
    description: ep.description ?? ep.episode_title,
  }
}

export default async function PodcastSlugPage({ params }: Props) {
  const { slug } = await params

  const ep = await getPodcastEpisode(slug)
  if (!ep) notFound()

  const episodes = await getSeriesEpisodes(ep.series_title)

  // Auth check to determine preview mode — graceful if Supabase is unavailable
  let isMember = false
  try {
    const { createClient } = await import('@/lib/supabase/server')
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('plan')
        .eq('id', user.id)
        .single()
      isMember = profile?.plan === 'monthly' || profile?.plan === 'lifetime'
    }
  } catch {
    // Supabase unavailable — treat as guest (preview mode)
  }

  // Security: when in preview mode, strip audio URLs from locked episodes
  // so they are never included in the server-rendered HTML.
  // Only the first episode gets its real audio_url; locked episodes receive
  // an empty string — PodcastPlayer blocks access to them client-side anyway,
  // but this prevents the URLs from leaking to unauthenticated visitors.
  const playerEpisodes = episodes.map((e, i) => ({
    slug:           e.slug,
    episode_number: e.episode_number,
    episode_title:  e.episode_title,
    audio_url:      (!isMember && i > 0) ? '' : e.audio_url,
    duration_sec:   e.duration_sec,
  }))

  return (
    <div className="pod-page">
      <div className="pod-breadcrumb">
        <a href="/podcasts" className="pod-back">← All podcasts</a>
        <span className="pod-bc-sep">·</span>
        <span className="pod-bc-series">{ep.series_title}</span>
      </div>

      <PodcastPlayer
        episodes={playerEpisodes}
        initialSlug={slug}
        artworkUrl={ep.artwork_url}
        seriesTitle={ep.series_title}
        previewMode={!isMember}
      />

      <style>{`
        .pod-page {
          padding-top: var(--nav-h, 80px);
          max-width: 860px; margin: 0 auto;
          padding-left: 24px; padding-right: 24px; padding-bottom: 80px;
        }
        .pod-breadcrumb {
          display: flex; align-items: center; gap: 10px;
          margin: 32px 0 28px; font-size: 13px; color: var(--muted);
        }
        .pod-back { color: var(--muted); text-decoration: none; transition: color .2s; }
        .pod-back:hover { color: var(--gold2); }
        .pod-bc-sep { opacity: .4; }
        .pod-bc-series { color: var(--fg2); }
      `}</style>
    </div>
  )
}

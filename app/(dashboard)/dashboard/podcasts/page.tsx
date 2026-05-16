import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { getAllPodcastSeries } from '@/lib/podcasts'
import PodcastPlayer from '@/components/PodcastPlayer'
import DashboardPodcastsGrid from '@/components/DashboardPodcastsGrid'
import { getSiteStats } from '@/lib/site-stats'
import { IMG } from '@/lib/storage'

export const metadata: Metadata = { title: 'Podcasts — Dashboard' }

function formatTotalHours(totalSec: number): string {
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

export default async function DashboardPodcastsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan')
    .eq('id', user!.id)
    .single()

  const plan      = profile?.plan || 'free'
  const hasAccess = plan === 'monthly' || plan === 'lifetime'

  const [allSeries, stats, favData] = await Promise.all([
    hasAccess ? getAllPodcastSeries() : Promise.resolve([]),
    getSiteStats(),
    hasAccess
      ? supabase.from('podcast_favorites').select('series_title').eq('user_id', user!.id)
      : Promise.resolve({ data: [] }),
  ])

  const favoriteSeries   = (favData.data ?? []).map((f: { series_title: string }) => f.series_title)
  const totalEpisodes    = allSeries.reduce((acc, s) => acc + s.episode_count, 0)
  const totalDurationSec = allSeries.reduce(
    (acc, s) => acc + s.episodes.reduce((a, e) => a + (e.duration_sec ?? 0), 0),
    0,
  )
  const hasContent = allSeries.length > 0

  // Featured: first favorited series, or first series
  const featuredSeries = allSeries.find(s => favoriteSeries.includes(s.series_title)) ?? allSeries[0]

  return (
    <>
      <div className="db-page-head">
        <div>
          <h1 className="db-page-title">Podcasts</h1>
          <p className="db-page-sub">
            {!hasAccess
              ? 'Upgrade to access the full podcast library'
              : hasContent
                ? `${allSeries.length} series · ${totalEpisodes} episodes · ${formatTotalHours(totalDurationSec)} of audio`
                : 'Episodes launching soon — you\'ll have instant access when they go live'}
          </p>
        </div>
        {!hasAccess && (
          <Link href="/pricing" className="btn-gold" style={{ fontSize: 13, padding: '11px 24px' }}>
            Unlock podcasts →
          </Link>
        )}
      </div>

      {!hasAccess ? (
        <div className="dpp-gate glass-card">
          <Image src={IMG.podcastCover} alt="Podcast" width={120} height={120} className="dpp-gate-img" />
          <div className="dpp-gate-text">
            <h3>Premium podcast library</h3>
            <p>
              Exclusive episodes covering marketing strategies, business systems, and entrepreneurship mindset.
              Subscribe to get instant access.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 16 }}>
              <Link href="/pricing" className="btn-gold" style={{ fontSize: 13 }}>
                Subscribe — ${stats.monthlyPrice}/mo →
              </Link>
              <Link href="/pricing#lifetime" className="btn-outline" style={{ fontSize: 13 }}>
                Lifetime — ${stats.lifetimePrice}
              </Link>
            </div>
          </div>
        </div>
      ) : !hasContent ? (
        <div className="db-empty glass-card">
          <div className="db-empty-icon">◉</div>
          <h3>Episodes coming soon</h3>
          <p>The podcast library will be available shortly. As a subscriber, you&apos;ll have immediate access the moment the first episode drops.</p>
        </div>
      ) : (
        <div className="dpp-content">
          {/* Featured player */}
          {featuredSeries && (
            <div className="dpp-featured glass-card">
              <div className="dpp-featured-header">
                <span className="cat-num">
                  {favoriteSeries.includes(featuredSeries.series_title) ? 'FAVORITE SERIES' : 'FEATURED SERIES'}
                </span>
              </div>
              <PodcastPlayer
                episodes={featuredSeries.episodes}
                artworkUrl={featuredSeries.artwork_url}
                seriesTitle={featuredSeries.series_title}
              />
            </div>
          )}

          {/* Interactive grid with category filter + favorites */}
          <DashboardPodcastsGrid
            series={allSeries}
            initialFavorites={favoriteSeries}
          />
        </div>
      )}

      <style>{`
        .db-page-head { display:flex;align-items:flex-start;justify-content:space-between;gap:20px;margin-bottom:40px;flex-wrap:wrap; }
        .db-page-title { font-family:var(--H);font-size:clamp(28px,4vw,44px);font-weight:900;letter-spacing:-.04em;margin:0 0 6px; }
        .db-page-sub { font-size:14px;color:var(--muted);margin:0; }
        .db-empty { padding:60px 40px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px; }
        .db-empty-icon { font-size:32px;color:var(--border2); }
        .db-empty h3 { font-family:var(--H);font-size:20px;font-weight:800;margin:0; }
        .db-empty p { font-size:14px;color:var(--muted);margin:0;max-width:480px;line-height:1.7; }
        .dpp-gate { display:flex;gap:32px;padding:40px;align-items:flex-start;border-left:3px solid var(--gold);margin-bottom:40px; }
        .dpp-gate-img { border-radius:12px;flex-shrink:0;object-fit:cover; }
        .dpp-gate-text { flex:1; }
        .dpp-gate-text h3 { font-family:var(--H);font-size:20px;font-weight:800;margin:0 0 10px; }
        .dpp-gate-text p { font-size:14px;color:var(--muted);line-height:1.7;margin:0; }
        .dpp-content { display:flex;flex-direction:column;gap:32px;min-width:0;overflow-x:hidden; }
        .dpp-featured { padding:32px; }
        .dpp-featured-header { margin-bottom:24px; }
        .dpp-grid-header { padding-bottom:16px;border-bottom:1px solid var(--border); }
        .dpp-grid { display:grid;grid-template-columns:repeat(2,1fr);gap:12px; }
        .dpp-card-art { flex-shrink:0;width:48px;height:48px;border-radius:8px;overflow:hidden;border:1px solid var(--border); }
        .dpp-card-art img { width:100%;height:100%;object-fit:cover; }
        .dpp-card-art-ph { width:100%;height:100%;background:var(--glass);display:flex;align-items:center;justify-content:center;font-size:16px;color:var(--border2); }
        .dpp-card-info { flex:1;display:flex;flex-direction:column;gap:3px;min-width:0; }
        .dpp-card-cat { font-size:8px;letter-spacing:.1em;color:var(--gold2); }
        .dpp-card-title { font-family:var(--H);font-size:13px;font-weight:700;color:var(--fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
        .dpp-card-meta { font-size:11px;color:var(--muted); }
        @media(max-width:640px) {
          .dpp-gate { flex-direction:column;gap:20px;padding:24px; }
          .dpp-grid { grid-template-columns:1fr; }
          .dpp-featured { display:none; }
          .dpp-card-title { white-space:normal;word-break:break-word; }
        }
      `}</style>
    </>
  )
}

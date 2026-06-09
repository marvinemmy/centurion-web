import type { Metadata } from 'next'
import { getAllPodcastSeries } from '@/lib/podcasts'
import DashboardPodcastsGrid from '@/components/DashboardPodcastsGrid'

export const metadata: Metadata = { title: 'Podcasts — Marcus Vance' }
export const revalidate = 3600

export default async function DashboardPodcastsPage() {
  const series = await getAllPodcastSeries()

  return (
    <div className="db-page">
      <div className="db-page-header">
        <div>
          <h1 className="db-page-title">Podcasts</h1>
          <p className="db-page-sub">{series.length} series · {series.reduce((s, c) => s + c.episode_count, 0)} episodes</p>
        </div>
      </div>

      {series.length === 0 ? (
        <div className="pod-empty glass-card">
          <span style={{ fontSize: 28, color: 'var(--border2)' }}>◉</span>
          <p>No podcast series available yet. Check back soon.</p>
        </div>
      ) : (
        <DashboardPodcastsGrid series={series} initialFavorites={[]} />
      )}

      <style>{`
        .db-page { padding: 40px 48px; max-width: 1200px; }
        .db-page-header { margin-bottom: 36px; }
        .db-page-title {
          font-family: var(--H);
          font-size: clamp(24px, 3vw, 36px);
          font-weight: 900;
          letter-spacing: -.04em;
          margin-bottom: 4px;
        }
        .db-page-sub { font-size: 13px; color: var(--muted); }
        .pod-empty {
          padding: 64px 32px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .pod-empty p { font-size: 14px; color: var(--muted); margin: 0; }

        .dpp-grid { display: flex; flex-direction: column; gap: 8px; }
        .dpp-grid-header { margin-bottom: 12px; margin-top: 8px; }
        .dpp-card-art {
          width: 72px; height: 72px; border-radius: 10px; overflow: hidden;
          background: var(--bg2); border: 1px solid var(--border); flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          font-size: 22px; color: var(--border2);
        }
        .dpp-card-art img { width: 100%; height: 100%; object-fit: cover; }
        .dpp-card-art-ph { font-size: 22px; color: var(--border2); }
        .dpp-card-info { display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1; }
        .dpp-card-cat { font-size: 9px; letter-spacing: .1em; color: var(--gold2); }
        .dpp-card-title {
          font-family: var(--H); font-size: 15px; font-weight: 700; letter-spacing: -.02em;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .dpp-card-meta { font-family: var(--MONO); font-size: 10px; color: var(--muted); letter-spacing: .06em; }
        @media (max-width: 900px) { .db-page { padding: 24px 20px; } }
      `}</style>
    </div>
  )
}

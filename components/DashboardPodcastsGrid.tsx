'use client'
import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type { PodcastSeries } from '@/lib/podcasts'
import { formatDuration } from '@/lib/podcasts'

const CATS = [
  { key: 'all',       label: 'All'       },
  { key: 'marketing', label: 'Marketing' },
  { key: 'funnels',   label: 'Funnels'   },
  { key: 'mindset',   label: 'Mindset'   },
  { key: 'content',   label: 'Content'   },
  { key: 'business',  label: 'Business'  },
]

const CAT_LABELS: Record<string, string> = {
  funnels: 'Funnels', marketing: 'Marketing', mindset: 'Mindset', content: 'Content', business: 'Business',
}

interface Props {
  series: PodcastSeries[]
  initialFavorites: string[]
}

export default function DashboardPodcastsGrid({ series, initialFavorites }: Props) {
  const [active,    setActive]   = useState('all')
  const [favorites, setFavorites] = useState<Set<string>>(new Set(initialFavorites))
  const [toggling,  setToggling]  = useState<string | null>(null)

  const filtered      = active === 'all' ? series : series.filter(s => s.category === active)
  const favoriteSeries = series.filter(s => favorites.has(s.series_title))

  async function toggleFav(seriesTitle: string) {
    if (toggling) return
    setToggling(seriesTitle)

    const next = new Set(favorites)
    if (next.has(seriesTitle)) next.delete(seriesTitle)
    else next.add(seriesTitle)
    setFavorites(next)

    try {
      await fetch('/api/podcasts/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seriesTitle }),
      })
    } catch {
      setFavorites(favorites)
    }
    setToggling(null)
  }

  return (
    <>
      {/* ── FAVORITES ─────────────────────── */}
      {favoriteSeries.length > 0 && (
        <div className="dpg-fav-section">
          <div className="dpp-grid-header" style={{ marginBottom: 12 }}>
            <span className="cat-num">FAVORITES — {favoriteSeries.length} SAVED</span>
          </div>
          <div className="dpp-grid">
            {favoriteSeries.map(s => (
              <SeriesCard
                key={s.series_title}
                s={s}
                isFav={true}
                toggling={toggling === s.series_title}
                onToggleFav={() => toggleFav(s.series_title)}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── CATEGORY FILTER ───────────────── */}
      <div className="dpg-filters">
        {CATS.map(c => {
          const count = c.key === 'all' ? series.length : series.filter(s => s.category === c.key).length
          if (c.key !== 'all' && count === 0) return null
          return (
            <button
              key={c.key}
              className={`dpg-filter-btn${active === c.key ? ' dpg-active' : ''}`}
              onClick={() => setActive(c.key)}
            >
              {c.label}
              <span className="dpg-filter-count">{count}</span>
            </button>
          )
        })}
      </div>

      {/* ── ALL SERIES ────────────────────── */}
      <div className="dpp-grid-header">
        <span className="cat-num">
          {active === 'all'
            ? `ALL SERIES — ${series.length} SHOWS`
            : `${(CAT_LABELS[active] ?? active).toUpperCase()} — ${filtered.length} SHOWS`}
        </span>
      </div>
      <div className="dpp-grid">
        {filtered.map(s => (
          <SeriesCard
            key={s.series_title}
            s={s}
            isFav={favorites.has(s.series_title)}
            toggling={toggling === s.series_title}
            onToggleFav={() => toggleFav(s.series_title)}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="dpg-empty">No series in this category.</div>
      )}

      <style>{`
        .dpg-fav-section { margin-bottom: 40px; }
        .dpg-filters {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin: 0 0 20px;
        }
        .dpg-filter-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          border: 1px solid var(--border);
          border-radius: 100px;
          background: transparent;
          color: var(--muted);
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .08em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all .2s;
        }
        .dpg-filter-btn:hover { border-color: var(--border2); color: var(--fg); }
        .dpg-filter-btn.dpg-active {
          border-color: rgba(196,150,58,.5);
          background: rgba(196,150,58,.08);
          color: var(--gold2);
        }
        .dpg-filter-count {
          font-size: 9px;
          background: var(--glass);
          border-radius: 100px;
          padding: 1px 6px;
          color: var(--border2);
          transition: color .2s;
        }
        .dpg-active .dpg-filter-count { color: var(--gold2); }
        .dpg-empty { padding: 32px 0; text-align: center; font-size: 13px; color: var(--muted); }
        .dpg-card-wrap {
          display: flex;
          align-items: center;
          gap: 0;
          padding: 0;
          text-decoration: none;
          color: inherit;
          transition: border-color .2s;
          overflow: hidden;
        }
        .dpg-card-link {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 16px 20px;
          text-decoration: none;
          color: inherit;
          min-width: 0;
        }
        .dpg-fav-btn {
          flex-shrink: 0;
          width: 44px;
          height: 100%;
          min-height: 60px;
          border: none;
          border-left: 1px solid var(--border);
          background: transparent;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--border2);
          transition: background .2s, color .2s;
        }
        .dpg-fav-btn:hover { background: rgba(196,150,58,.06); color: var(--gold2); }
        .dpg-fav-btn.dpg-fav-on { color: var(--gold2); background: rgba(196,150,58,.06); }
        .dpg-fav-btn:disabled { opacity: .4; cursor: default; }
        @media(max-width:640px) {
          .dpg-card-wrap { flex-wrap: nowrap; }
        }
      `}</style>
    </>
  )
}

function SeriesCard({
  s, isFav, toggling, onToggleFav,
}: {
  s: PodcastSeries
  isFav: boolean
  toggling: boolean
  onToggleFav: () => void
}) {
  return (
    <div className="dpg-card-wrap glass-card">
      <Link href={`/podcasts/${s.slug_prefix}-ep1`} className="dpg-card-link">
        <div className="dpp-card-art">
          {s.artwork_url ? (
            <Image src={s.artwork_url} alt={s.series_title} width={72} height={72} />
          ) : (
            <div className="dpp-card-art-ph">◉</div>
          )}
        </div>
        <div className="dpp-card-info">
          {s.category && (
            <span className="dpp-card-cat cat-num">{CAT_LABELS[s.category] ?? s.category}</span>
          )}
          <span className="dpp-card-title">{s.series_title}</span>
          <span className="dpp-card-meta">
            {s.episode_count} ep · {formatDuration(s.episodes[0]?.duration_sec)}
          </span>
        </div>
      </Link>
      <button
        className={`dpg-fav-btn${isFav ? ' dpg-fav-on' : ''}`}
        disabled={toggling}
        onClick={onToggleFav}
        aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
        title={isFav ? 'Remove from favorites' : 'Save to favorites'}
      >
        {isFav ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        )}
      </button>
    </div>
  )
}

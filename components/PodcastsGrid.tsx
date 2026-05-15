'use client'
import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type { PodcastSeries } from '@/lib/podcasts'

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

export default function PodcastsGrid({ series }: { series: PodcastSeries[] }) {
  const [active, setActive] = useState('all')

  const filtered = active === 'all'
    ? series
    : series.filter(s => s.category === active)

  return (
    <>
      <div className="pod-filters">
        {CATS.map(c => {
          const count = c.key === 'all' ? series.length : series.filter(s => s.category === c.key).length
          if (c.key !== 'all' && count === 0) return null
          return (
            <button
              key={c.key}
              className={`pod-filter-btn${active === c.key ? ' pf-active' : ''}`}
              onClick={() => setActive(c.key)}
            >
              {c.label}
              <span className="pf-count">{count}</span>
            </button>
          )
        })}
      </div>

      <div className="pod-grid">
        {filtered.map(s => (
          <Link key={s.series_title} href={`/podcasts/${s.slug_prefix}-ep1`} className="pod-card glass-card">
            <div className="pod-card-art">
              {s.artwork_url ? (
                <Image src={s.artwork_url} alt={s.series_title} width={120} height={120} />
              ) : (
                <div className="pod-card-art-placeholder">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--border2)" strokeWidth="1.5">
                    <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                  </svg>
                </div>
              )}
            </div>
            <div className="pod-card-info">
              {s.category && (
                <span className="pod-card-cat cat-num">{CAT_LABELS[s.category] ?? s.category}</span>
              )}
              <h3 className="pod-card-title">{s.series_title}</h3>
              <div className="pod-card-meta">
                <span>{s.episode_count} episode{s.episode_count !== 1 ? 's' : ''}</span>
                <span className="pod-card-arrow">→</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="pod-filter-empty">No series in this category yet.</div>
      )}

      <style>{`
        .pod-filters {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 32px;
        }
        .pod-filter-btn {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 7px 16px;
          border: 1px solid var(--border);
          border-radius: 100px;
          background: transparent;
          color: var(--muted);
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .08em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all .2s;
        }
        .pod-filter-btn:hover { border-color: var(--border2); color: var(--fg); }
        .pod-filter-btn.pf-active {
          border-color: rgba(196,150,58,.5);
          background: rgba(196,150,58,.08);
          color: var(--gold2);
        }
        .pf-count {
          font-size: 9px;
          background: var(--glass);
          border-radius: 100px;
          padding: 1px 7px;
          color: var(--border2);
          transition: color .2s;
        }
        .pf-active .pf-count { color: var(--gold2); }
        .pod-filter-empty {
          padding: 48px 0;
          text-align: center;
          font-size: 13px;
          color: var(--muted);
        }
      `}</style>
    </>
  )
}

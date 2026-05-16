'use client'

import { useState } from 'react'
import Link from 'next/link'

export interface CourseProgress {
  slug:        string
  title:       string
  progress_pct: number
  completed:   boolean
}

export interface PodcastProgress {
  series_title:      string
  slug_prefix:       string
  episodes_listened: number
  episodes_total:    number
  completed:         boolean
}

interface Props {
  coursesInProgress: CourseProgress[]
  coursesCompleted:  CourseProgress[]
  podcastsInProgress: PodcastProgress[]
  podcastsCompleted:  PodcastProgress[]
}

function CollapseSection({
  title, count, children, defaultOpen = false,
}: {
  title: string; count: number; children: React.ReactNode; defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="opp-section glass-card">
      <button className="opp-toggle" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <span className="opp-toggle-title">{title}</span>
        <span className="opp-toggle-count">{count}</span>
        <span className={`opp-toggle-arrow${open ? ' open' : ''}`}>›</span>
      </button>
      {open && <div className="opp-body">{children}</div>}
    </div>
  )
}

function CourseRow({ c }: { c: CourseProgress }) {
  return (
    <Link href={`/courses/${c.slug}`} className="opp-row">
      <div className="opp-row-info">
        <span className="opp-row-title">{c.title}</span>
        <span className={`opp-row-badge ${c.completed ? 'done' : 'prog'}`}>
          {c.completed ? 'Terminé' : `${c.progress_pct}%`}
        </span>
      </div>
      {!c.completed && (
        <div className="opp-bar">
          <div className="opp-bar-fill" style={{ width: `${c.progress_pct}%` }} />
        </div>
      )}
    </Link>
  )
}

function PodcastRow({ p }: { p: PodcastProgress }) {
  const pct = p.episodes_total > 0 ? Math.round((p.episodes_listened / p.episodes_total) * 100) : 0
  return (
    <Link href={`/podcasts/${p.slug_prefix}-ep1`} className="opp-row">
      <div className="opp-row-info">
        <span className="opp-row-title">{p.series_title}</span>
        <span className={`opp-row-badge ${p.completed ? 'done' : 'prog'}`}>
          {p.completed ? 'Terminé' : `${p.episodes_listened}/${p.episodes_total} ep · ${pct}%`}
        </span>
      </div>
      {!p.completed && (
        <div className="opp-bar">
          <div className="opp-bar-fill" style={{ width: `${pct}%` }} />
        </div>
      )}
    </Link>
  )
}

export default function OverviewProgressPanel({
  coursesInProgress, coursesCompleted, podcastsInProgress, podcastsCompleted,
}: Props) {
  const stats = [
    { label: 'Cours en cours',     value: coursesInProgress.length,  icon: '▦', color: 'var(--gold2)' },
    { label: 'Cours terminés',     value: coursesCompleted.length,   icon: '✓', color: '#4caf50'      },
    { label: 'Podcasts commencés', value: podcastsInProgress.length, icon: '◉', color: 'var(--gold2)' },
    { label: 'Podcasts terminés',  value: podcastsCompleted.length,  icon: '◎', color: '#4caf50'      },
  ]

  return (
    <>
      {/* Stats cards */}
      <div className="opp-stats">
        {stats.map(s => (
          <div key={s.label} className="opp-stat glass-card">
            <div className="opp-stat-icon" style={{ color: s.color }}>{s.icon}</div>
            <div className="opp-stat-val" style={{ color: s.color }}>{s.value}</div>
            <div className="opp-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Expandable lists */}
      <div className="opp-lists">
        {/* Cours en cours */}
        {coursesInProgress.length > 0 && (
          <CollapseSection title="Cours en cours" count={coursesInProgress.length} defaultOpen={true}>
            {coursesInProgress.map(c => <CourseRow key={c.slug} c={c} />)}
          </CollapseSection>
        )}

        {/* Cours terminés */}
        {coursesCompleted.length > 0 && (
          <CollapseSection title="Cours terminés" count={coursesCompleted.length}>
            {coursesCompleted.map(c => <CourseRow key={c.slug} c={c} />)}
          </CollapseSection>
        )}

        {/* Podcasts en cours */}
        {podcastsInProgress.length > 0 && (
          <CollapseSection title="Podcasts en cours" count={podcastsInProgress.length} defaultOpen={true}>
            {podcastsInProgress.map(p => <PodcastRow key={p.series_title} p={p} />)}
          </CollapseSection>
        )}

        {/* Podcasts terminés */}
        {podcastsCompleted.length > 0 && (
          <CollapseSection title="Podcasts terminés" count={podcastsCompleted.length}>
            {podcastsCompleted.map(p => <PodcastRow key={p.series_title} p={p} />)}
          </CollapseSection>
        )}

        {/* État vide global */}
        {coursesInProgress.length === 0 && coursesCompleted.length === 0 &&
         podcastsInProgress.length === 0 && podcastsCompleted.length === 0 && (
          <div className="opp-empty glass-card">
            <span className="opp-empty-icon">▦</span>
            <p>Aucune progression enregistrée — commence un cours ou un podcast pour voir tes stats ici.</p>
          </div>
        )}
      </div>

      <style>{`
        /* Stats */
        .opp-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 32px;
        }
        .opp-stat {
          padding: 22px 20px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .opp-stat-icon {
          font-size: 18px;
          line-height: 1;
        }
        .opp-stat-val {
          font-family: var(--H);
          font-size: clamp(28px, 3vw, 40px);
          font-weight: 900;
          letter-spacing: -.04em;
          line-height: 1;
        }
        .opp-stat-label {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .06em;
          color: var(--muted);
          text-transform: uppercase;
        }

        /* Sections */
        .opp-lists {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 40px;
        }
        .opp-section {
          overflow: hidden;
        }
        .opp-toggle {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 22px;
          background: none;
          border: none;
          cursor: pointer;
          text-align: left;
          color: var(--fg);
          transition: background .15s;
        }
        .opp-toggle:hover {
          background: rgba(255,255,255,.02);
        }
        .opp-toggle-title {
          font-family: var(--H);
          font-size: 14px;
          font-weight: 700;
          flex: 1;
        }
        .opp-toggle-count {
          font-family: var(--MONO);
          font-size: 11px;
          color: var(--gold2);
          background: rgba(196,150,58,.1);
          border: 1px solid rgba(196,150,58,.2);
          border-radius: 100px;
          padding: 2px 10px;
        }
        .opp-toggle-arrow {
          font-size: 18px;
          color: var(--muted);
          transform: rotate(0deg);
          transition: transform .2s;
          line-height: 1;
        }
        .opp-toggle-arrow.open {
          transform: rotate(90deg);
        }

        /* Rows */
        .opp-body {
          border-top: 1px solid var(--border);
          padding: 8px 0;
        }
        .opp-row {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 12px 22px;
          text-decoration: none;
          color: inherit;
          transition: background .15s;
          border-bottom: 1px solid rgba(255,255,255,.03);
        }
        .opp-row:last-child {
          border-bottom: none;
        }
        .opp-row:hover {
          background: rgba(196,150,58,.04);
        }
        .opp-row-info {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .opp-row-title {
          font-size: 13px;
          color: var(--fg);
          font-weight: 500;
          flex: 1;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .opp-row-badge {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .08em;
          padding: 3px 10px;
          border-radius: 100px;
          flex-shrink: 0;
        }
        .opp-row-badge.prog {
          background: rgba(196,150,58,.08);
          color: var(--gold2);
          border: 1px solid rgba(196,150,58,.2);
        }
        .opp-row-badge.done {
          background: rgba(76,175,80,.08);
          color: #4caf50;
          border: 1px solid rgba(76,175,80,.2);
        }
        .opp-bar {
          height: 3px;
          background: var(--border);
          border-radius: 3px;
          overflow: hidden;
        }
        .opp-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--gold), var(--gold2));
          border-radius: 3px;
          transition: width .4s;
        }

        /* Empty */
        .opp-empty {
          padding: 48px 32px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .opp-empty-icon {
          font-size: 28px;
          color: var(--border2);
        }
        .opp-empty p {
          font-size: 13px;
          color: var(--muted);
          margin: 0;
          max-width: 400px;
          line-height: 1.6;
        }

        @media (max-width: 1100px) {
          .opp-stats { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 640px) {
          .opp-stats { grid-template-columns: repeat(2, 1fr); }
          .opp-toggle { padding: 14px 16px; }
          .opp-row { padding: 10px 16px; }
        }
      `}</style>
    </>
  )
}

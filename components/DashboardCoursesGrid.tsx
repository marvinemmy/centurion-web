'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'

export interface CourseItem {
  slug:         string
  title:        string
  excerpt:      string | null
  category:     string
  image_url:    string | null
  progress_pct: number
  completed:    boolean
}

const CATS = [
  { key: 'all',       label: 'All'       },
  { key: 'marketing', label: 'Marketing' },
  { key: 'funnels',   label: 'Funnels'   },
  { key: 'business',  label: 'Business'  },
  { key: 'content',   label: 'Content'   },
  { key: 'mindset',   label: 'Mindset'   },
]

const CAT_COLORS: Record<string, string> = {
  marketing: '#3B82F6', funnels: '#8B5CF6', business: '#10B981',
  content: '#F59E0B', mindset: '#EC4899',
}

interface Props {
  courses:          CourseItem[]
  initialFavorites: string[]
}

export default function DashboardCoursesGrid({ courses, initialFavorites }: Props) {
  const [active,    setActive]    = useState('all')
  const [query,     setQuery]     = useState('')
  const [favorites, setFavorites] = useState<Set<string>>(new Set(initialFavorites))
  const [toggling,  setToggling]  = useState<string | null>(null)
  const [view,      setView]      = useState<'all' | 'favorites' | 'in-progress'>('all')

  async function toggleFav(slug: string) {
    setToggling(slug)
    const res  = await fetch('/api/favorites/course', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug }) })
    const data = await res.json() as { favorited?: boolean }
    if (res.ok) {
      setFavorites(prev => {
        const next = new Set(prev)
        if (data.favorited) next.add(slug); else next.delete(slug)
        return next
      })
    }
    setToggling(null)
  }

  const filtered = useMemo(() => {
    let list = courses
    if (view === 'favorites')   list = list.filter(c => favorites.has(c.slug))
    if (view === 'in-progress') list = list.filter(c => c.progress_pct > 0 && !c.completed)
    if (active !== 'all')       list = list.filter(c => c.category === active)
    if (query.trim())           list = list.filter(c => c.title.toLowerCase().includes(query.toLowerCase()))
    return list
  }, [courses, active, query, favorites, view])

  const inProgress = courses.filter(c => c.progress_pct > 0 && !c.completed).length
  const completed  = courses.filter(c => c.completed).length
  const favCount   = favorites.size

  return (
    <>
      {/* Stats strip */}
      <div className="dcg-stats">
        {[
          { label: 'Total courses',  val: courses.length },
          { label: 'In progress',    val: inProgress     },
          { label: 'Completed',      val: completed      },
          { label: 'Saved',          val: favCount       },
        ].map(s => (
          <div key={s.label} className="dcg-stat glass-card">
            <div className="dcg-stat-n">{s.val}</div>
            <div className="dcg-stat-l">{s.label}</div>
          </div>
        ))}
      </div>

      {/* View tabs */}
      <div className="dcg-toolbar">
        <div className="dcg-view-tabs">
          {(['all', 'in-progress', 'favorites'] as const).map(v => (
            <button key={v} className={`dcg-view-tab ${view === v ? 'active' : ''}`} onClick={() => setView(v)}>
              {v === 'all' ? 'All courses' : v === 'in-progress' ? `In progress (${inProgress})` : `Saved (${favCount})`}
            </button>
          ))}
        </div>
        <input
          className="dcg-search"
          type="search"
          placeholder="Search a course…"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>

      {/* Category filter */}
      <div className="dcg-cats">
        {CATS.map(c => (
          <button key={c.key} className={`dcg-cat ${active === c.key ? 'active' : ''}`} onClick={() => setActive(c.key)}>
            {c.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="dcg-empty glass-card">
          <div className="dcg-empty-icon">▦</div>
          <p>{view === 'favorites' ? 'No saved courses yet — click ♡ on any course.' : view === 'in-progress' ? 'No courses started yet — pick one below.' : 'No courses match your search.'}</p>
        </div>
      ) : (
        <div className="dcg-grid">
          {filtered.map(c => {
            const isFav = favorites.has(c.slug)
            const accentColor = CAT_COLORS[c.category] ?? 'var(--gold2)'
            return (
              <div key={c.slug} className="dcg-card glass-card">
                {/* Progress bar top */}
                <div className="dcg-prog-bar">
                  <div className="dcg-prog-fill" style={{ width: `${c.progress_pct}%`, background: c.completed ? '#4caf50' : 'linear-gradient(90deg,var(--gold),var(--gold2))' }} />
                </div>

                {/* Thumbnail / placeholder */}
                {c.image_url ? (
                  <Image src={c.image_url} alt={c.title} width={400} height={225} className="dcg-thumb" />
                ) : (
                  <div className="dcg-thumb-ph" style={{ background: `linear-gradient(135deg,${accentColor}18,${accentColor}06)`, borderBottom: `1px solid ${accentColor}22` }}>
                    <span style={{ color: accentColor, fontSize: 11, letterSpacing: '.1em', fontFamily: 'var(--MONO)' }}>{c.category.toUpperCase()}</span>
                  </div>
                )}

                <div className="dcg-body">
                  {/* Status + fav */}
                  <div className="dcg-meta">
                    <span className={`dcg-badge ${c.completed ? 'done' : c.progress_pct > 0 ? 'progress' : 'new'}`}>
                      {c.completed ? 'Completed' : c.progress_pct > 0 ? `${c.progress_pct}%` : 'Not started'}
                    </span>
                    <button
                      className={`dcg-fav-btn ${isFav ? 'active' : ''}`}
                      onClick={() => toggleFav(c.slug)}
                      disabled={toggling === c.slug}
                      aria-label={isFav ? 'Remove from saved' : 'Save'}
                    >
                      {isFav ? '♥' : '♡'}
                    </button>
                  </div>

                  <h3 className="dcg-title">{c.title}</h3>
                  {c.excerpt && <p className="dcg-excerpt">{c.excerpt}</p>}

                  <Link href={`/courses/${c.slug}`} className="dcg-cta cat-num">
                    {c.progress_pct > 0 && !c.completed ? 'CONTINUE →' : c.completed ? 'REVIEW →' : 'START →'}
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <style>{`
        .dcg-stats { display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:28px; }
        .dcg-stat { padding:16px 20px;text-align:center; }
        .dcg-stat-n { font-family:var(--H);font-size:clamp(22px,3vw,32px);font-weight:900;letter-spacing:-.04em;color:var(--gold2);margin-bottom:2px; }
        .dcg-stat-l { font-size:11px;color:var(--muted);font-family:var(--MONO);letter-spacing:.05em; }

        .dcg-toolbar { display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:16px;flex-wrap:wrap; }
        .dcg-view-tabs { display:flex;gap:4px; }
        .dcg-view-tab { background:none;border:1px solid var(--border);border-radius:100px;padding:7px 16px;font-family:var(--MONO);font-size:10px;letter-spacing:.08em;color:var(--muted);cursor:pointer;transition:all .2s; }
        .dcg-view-tab.active,.dcg-view-tab:hover { border-color:var(--gold2);color:var(--gold2);background:rgba(196,150,58,.06); }
        .dcg-search { background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:8px;padding:9px 14px;font-family:var(--MONO);font-size:12px;color:var(--fg);outline:none;transition:border-color .2s;width:220px; }
        .dcg-search:focus { border-color:var(--gold2); }

        .dcg-cats { display:flex;gap:8px;margin-bottom:24px;flex-wrap:wrap; }
        .dcg-cat { background:none;border:1px solid var(--border);border-radius:100px;padding:6px 16px;font-family:var(--MONO);font-size:10px;letter-spacing:.1em;color:var(--muted);cursor:pointer;transition:all .2s; }
        .dcg-cat.active,.dcg-cat:hover { border-color:var(--gold2);color:var(--gold2);background:rgba(196,150,58,.06); }

        .dcg-empty { padding:48px 32px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px; }
        .dcg-empty-icon { font-size:28px;color:var(--border2); }
        .dcg-empty p { font-size:13px;color:var(--muted);margin:0; }

        .dcg-grid { display:grid;grid-template-columns:repeat(3,1fr);gap:16px; }
        .dcg-card { display:flex;flex-direction:column;overflow:hidden;transition:border-color .2s; }
        .dcg-card:hover { border-color:rgba(196,150,58,.25); }
        .dcg-prog-bar { height:3px;background:var(--border);flex-shrink:0; }
        .dcg-prog-fill { height:100%;transition:width .5s; }
        .dcg-thumb { width:100%;height:140px;object-fit:cover;display:block;flex-shrink:0; }
        .dcg-thumb-ph { width:100%;height:100px;display:flex;align-items:center;justify-content:center;flex-shrink:0; }
        .dcg-body { padding:16px;display:flex;flex-direction:column;gap:8px;flex:1; }
        .dcg-meta { display:flex;align-items:center;justify-content:space-between; }
        .dcg-badge { font-family:var(--MONO);font-size:9px;letter-spacing:.1em;padding:3px 10px;border-radius:100px; }
        .dcg-badge.new { background:var(--glass2);color:var(--muted); }
        .dcg-badge.progress { background:rgba(196,150,58,.08);color:var(--gold2);border:1px solid rgba(196,150,58,.2); }
        .dcg-badge.done { background:rgba(76,175,80,.08);color:#4caf50;border:1px solid rgba(76,175,80,.2); }
        .dcg-fav-btn { background:none;border:none;font-size:17px;cursor:pointer;color:var(--border2);padding:0 2px;transition:color .2s,transform .15s; }
        .dcg-fav-btn.active { color:var(--gold2); }
        .dcg-fav-btn:hover:not(:disabled) { color:var(--gold2);transform:scale(1.15); }
        .dcg-fav-btn:disabled { opacity:.5;cursor:not-allowed; }
        .dcg-title { font-family:var(--H);font-size:13px;font-weight:700;color:var(--fg);line-height:1.35;flex:1; }
        .dcg-excerpt { font-size:11px;color:var(--muted);line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden; }
        .dcg-cta { font-size:10px;color:var(--gold2);letter-spacing:.1em;text-decoration:none;margin-top:auto; }
        .dcg-cta:hover { color:var(--fg); }

        @media(max-width:1100px) { .dcg-grid{grid-template-columns:repeat(2,1fr)} .dcg-stats{grid-template-columns:repeat(2,1fr)} }
        @media(max-width:640px)  { .dcg-grid{grid-template-columns:1fr} .dcg-stats{grid-template-columns:repeat(2,1fr)} .dcg-toolbar{flex-direction:column;align-items:flex-start} .dcg-search{width:100%} }
      `}</style>
    </>
  )
}

'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import AISearch from '@/components/AISearch'

interface Course {
  id: string
  slug: string
  title: string
  cat: string
  imgUrl: string | null
  excerptText: string
}

interface Cat {
  key: string
  label: string
  code: string
}

const CAT_COLORS: Record<string, [string, string]> = {
  marketing: ['#C4963A', '#1a1005'],
  funnels:   ['#3A7FC4', '#05101a'],
  business:  ['#3AC47A', '#051a10'],
  content:   ['#9A3AC4', '#120518'],
  mindset:   ['#C43A3A', '#1a0505'],
}

function CourseThumb({ imgUrl, title, cat, index }: { imgUrl: string | null; title: string; cat: string; index: number }) {
  const [failed, setFailed] = useState(false)
  const [accent, bg] = CAT_COLORS[cat] ?? CAT_COLORS.marketing
  const angles = [135, 148, 122, 155, 115, 140, 128]
  const angle = angles[index % angles.length]

  if (!imgUrl || failed) {
    return (
      <div
        className="f-img-placeholder"
        style={{ background: `linear-gradient(${angle}deg, ${bg} 0%, ${accent}28 100%)`, borderLeft: `3px solid ${accent}55` }}
      >
        <div className="f-thumb-inner">
          <span className="f-thumb-num">{String(index + 1).padStart(2, '0')}</span>
          <span className="f-thumb-cat">{cat.toUpperCase()}</span>
        </div>
      </div>
    )
  }

  return (
    <Image
      src={imgUrl}
      alt={title}
      width={480}
      height={270}
      className="f-img"
      onError={() => setFailed(true)}
    />
  )
}

export default function FormationsClient({
  courses,
  cats,
  counts,
}: {
  courses: Course[]
  cats: Cat[]
  counts: Record<string, number>
}) {
  const [activeCat, setActiveCat] = useState('all')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    return courses.filter(c => {
      const catMatch = activeCat === 'all' || c.cat === activeCat
      const searchMatch = !search || c.title.toLowerCase().includes(search.toLowerCase())
      return catMatch && searchMatch
    })
  }, [courses, activeCat, search])

  return (
    <section className="formations-body">
      <div className="container">
        {/* AI Search */}
        <div className="f-ai-wrap">
          <AISearch />
        </div>

        {/* Filters + Search */}
        <div className="f-controls">
          <div className="f-filters">
            {cats.map(cat => (
              <button
                key={cat.key}
                className={`f-filter-btn${activeCat === cat.key ? ' active' : ''}`}
                onClick={() => setActiveCat(cat.key)}
              >
                <span className="f-filter-code">{cat.code}</span>
                {cat.label}
                <span className="f-count">{counts[cat.key] || 0}</span>
              </button>
            ))}
          </div>
          <div className="f-search-wrap">
            <svg className="f-search-icon" width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.2"/>
              <line x1="9.5" y1="9.5" x2="13" y2="13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            <input
              type="text"
              placeholder="Search..."
              className="f-search"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="f-clear" onClick={() => setSearch('')} aria-label="Clear search">×</button>
            )}
          </div>
        </div>

        {/* Results count */}
        <div className="f-results-bar">
          <span className="cat-num">{filtered.length} course{filtered.length !== 1 ? 's' : ''}</span>
          {search && (
            <span className="cat-num" style={{ color: 'var(--gold)' }}>
              — &ldquo;{search}&rdquo;
            </span>
          )}
        </div>

        {/* Grid */}
        <div className="f-grid">
          {filtered.map((course, i) => (
            <a
              key={course.id}
              href={`/courses/${course.slug}`}
              className="f-card glass-card"
            >
              <div className="f-img-wrap">
                <CourseThumb imgUrl={course.imgUrl} title={course.title} cat={course.cat} index={i} />
                <div className="f-card-overlay" />
                <div className="f-card-labels">
                  <span className="cat-num">MODULE — {String(i + 1).padStart(2, '0')}</span>
                  <span className="cat-num f-cat-label">{course.cat.toUpperCase()}</span>
                </div>
              </div>
              <div className="f-card-body">
                <h3 className="f-card-title">{course.title}</h3>
                {course.excerptText && (
                  <p className="f-card-excerpt">{course.excerptText}…</p>
                )}
                <div className="f-card-footer">
                  <span className="f-card-link">ACCESS →</span>
                  <span className="f-stars">★★★★★</span>
                </div>
              </div>
            </a>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="f-empty">
            <span className="mono" style={{ fontSize: '10px', letterSpacing: '.2em' }}>NO RESULTS</span>
            <p>No course found for &ldquo;{search}&rdquo;</p>
            <button onClick={() => { setSearch(''); setActiveCat('all') }} className="btn-outline" style={{ marginTop: 16 }}>
              Reset filters
            </button>
          </div>
        )}
      </div>

      <style>{`
        .formations-body { padding: 60px 0 120px; }
        .f-ai-wrap { margin-bottom: 36px; }

        .f-controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 24px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }
        .f-filters { display: flex; gap: 6px; flex-wrap: wrap; }
        .f-filter-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background: transparent;
          border: 1px solid var(--border);
          border-radius: 4px;
          padding: 7px 14px;
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--muted);
          cursor: pointer;
          transition: border-color .2s, color .2s, background .2s;
        }
        .f-filter-btn:hover { border-color: var(--border2); color: var(--fg); }
        .f-filter-btn.active {
          background: rgba(196,150,58,.08);
          border-color: rgba(196,150,58,.35);
          color: var(--gold2);
        }
        .f-filter-code { font-size: 9px; opacity: .5; letter-spacing: .05em; }
        .f-count { background: var(--glass2); border-radius: 3px; padding: 1px 6px; font-size: 9px; }
        .f-filter-btn.active .f-count { background: rgba(196,150,58,.15); }

        .f-search-wrap { position: relative; display: flex; align-items: center; }
        .f-search-icon { position: absolute; left: 14px; color: var(--muted); pointer-events: none; }
        .f-search {
          background: transparent;
          border: 1px solid var(--border);
          border-radius: 4px;
          padding: 9px 36px;
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--fg);
          width: 240px;
          outline: none;
          transition: border-color .2s;
        }
        .f-search:focus { border-color: rgba(196,150,58,.4); }
        .f-search::placeholder { color: var(--dim); }
        .f-clear {
          position: absolute;
          right: 12px;
          background: none;
          border: none;
          color: var(--muted);
          cursor: pointer;
          font-size: 16px;
          line-height: 1;
          padding: 0;
          transition: color .15s;
        }
        .f-clear:hover { color: var(--fg); }

        .f-results-bar {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 28px;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--border);
        }

        .f-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2px;
          border: 1px solid var(--border);
          border-radius: 12px;
          overflow: hidden;
        }
        .f-card {
          display: flex;
          flex-direction: column;
          overflow: hidden;
          text-decoration: none;
          border-right: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
          background: transparent;
          transition: background .25s;
        }
        .f-card:hover { background: var(--glass); }
        .f-card:hover .f-img { transform: scale(1.06); filter: grayscale(0%); }
        .f-img-wrap {
          position: relative;
          aspect-ratio: 16/9;
          overflow: hidden;
          background: var(--bg2);
        }
        .f-img {
          width: 100%; height: 100%;
          object-fit: cover;
          transition: transform .7s cubic-bezier(.16,1,.3,1), filter .4s;
          filter: grayscale(15%);
        }
        .f-img-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: opacity .3s;
        }
        .f-card:hover .f-img-placeholder { opacity: .8; }
        .f-thumb-inner { display: flex; flex-direction: column; align-items: center; gap: 6px; }
        .f-thumb-num {
          font-family: var(--MONO);
          font-size: clamp(20px, 4vw, 40px);
          font-weight: 400;
          color: rgba(255,255,255,.1);
          letter-spacing: -.06em;
          line-height: 1;
        }
        .f-thumb-cat {
          font-family: var(--MONO);
          font-size: 8px;
          letter-spacing: .18em;
          color: rgba(255,255,255,.2);
          text-transform: uppercase;
        }
        .f-card-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(5,6,9,.65) 0%, transparent 50%);
        }
        .f-card-labels {
          position: absolute;
          bottom: 10px; left: 12px; right: 12px;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
        }
        .f-cat-label { color: var(--gold); }
        .f-card-body {
          padding: 18px;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .f-card-title {
          font-family: var(--H);
          font-size: 14px;
          font-weight: 700;
          letter-spacing: -.02em;
          line-height: 1.3;
          color: var(--fg);
          flex: 1;
        }
        .f-card-excerpt { font-size: 12px; color: var(--muted); line-height: 1.6; }
        .f-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 10px;
          border-top: 1px solid var(--border);
        }
        .f-card-link { font-family: var(--MONO); font-size: 10px; letter-spacing: .12em; color: var(--gold2); }
        .f-stars { color: var(--gold); font-size: 11px; letter-spacing: 2px; }

        .f-empty {
          text-align: center;
          padding: 80px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }
        .f-empty p { font-size: 16px; color: var(--muted); }

        @media (max-width: 1100px) { .f-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 640px) {
          .f-grid { grid-template-columns: 1fr; }
          .f-controls { flex-direction: column; align-items: flex-start; }
          .f-search { width: 100%; }
        }
      `}</style>
    </section>
  )
}

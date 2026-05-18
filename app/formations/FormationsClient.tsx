'use client'

import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import AISearch from '@/components/AISearch'
import StarRating from '@/components/StarRating'

interface Course {
  id: string
  slug: string
  title: string
  cat: string
  imgUrl: string | null
  excerptText: string
  publicRating: number
  reviewCount: number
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

// ── Series detection ─────────────────────────────────────────────────────────
// Strip trailing vol/part/number indicators to find the "family" key
function extractSeriesKey(title: string): string | null {
  const patterns = [
    /\s*[-–:]?\s*(vol\.?|volume|part|partie|module|ep\.?|episode|chapter|tome)\s*\.?\s*\d+\s*$/i,
    /\s*#\s*\d+\s*$/,
    /\s*\(\s*\d+\s*\)\s*$/,
    /\s+(i{1,3}|iv|vi{0,3}|ix|x{1,2})\s*$/i,
    /\s+\d+\s*$/,
  ]
  let cleaned = title.trim()
  for (const p of patterns) {
    const test = cleaned.replace(p, '').trim()
    if (test.length > 3 && test !== cleaned) { cleaned = test; break }
  }
  return cleaned !== title.trim() ? cleaned : null
}

function buildSeriesMap(courses: Course[]): Map<string, string[]> {
  const groups = new Map<string, string[]>()
  courses.forEach(c => {
    const key = extractSeriesKey(c.title)
    if (!key) return
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(c.id)
  })
  // Keep only actual series (2+ courses)
  groups.forEach((ids, key) => { if (ids.length < 2) groups.delete(key) })
  return groups
}

type SortMode = 'default' | 'az' | 'za'

// ── Thumbnail ────────────────────────────────────────────────────────────────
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

// ── Main component ────────────────────────────────────────────────────────────
export default function FormationsClient({
  courses,
  cats,
  counts,
}: {
  courses: Course[]
  cats: Cat[]
  counts: Record<string, number>
}) {
  const t = useTranslations('formations')
  const searchParams = useSearchParams()
  const [activeCat, setActiveCat]   = useState(() => searchParams.get('cat') || 'all')
  const [search, setSearch]         = useState('')
  const [sort, setSort]             = useState<SortMode>('default')
  const [seriesOnly, setSeriesOnly] = useState(false)

  // Build series lookup: courseId → { key, total, position }
  const seriesInfo = useMemo(() => {
    const map = buildSeriesMap(courses)
    const info = new Map<string, { key: string; total: number; position: number }>()
    map.forEach((ids, key) => {
      ids.forEach((id, pos) => info.set(id, { key, total: ids.length, position: pos + 1 }))
    })
    return info
  }, [courses])

  const seriesCoursesCount = seriesInfo.size

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    let result = courses.filter(c => {
      const catMatch    = activeCat === 'all' || c.cat === activeCat
      const searchMatch = !search ||
        c.title.toLowerCase().includes(q) ||
        c.excerptText.toLowerCase().includes(q)
      const seriesMatch = !seriesOnly || seriesInfo.has(c.id)
      return catMatch && searchMatch && seriesMatch
    })

    if (sort === 'az') result = [...result].sort((a, b) => a.title.localeCompare(b.title))
    if (sort === 'za') result = [...result].sort((a, b) => b.title.localeCompare(a.title))

    return result
  }, [courses, activeCat, search, sort, seriesOnly, seriesInfo])

  const hasActiveFilters = search || seriesOnly || sort !== 'default' || activeCat !== 'all'

  function resetAll() {
    setSearch('')
    setActiveCat('all')
    setSort('default')
    setSeriesOnly(false)
  }

  return (
    <section className="formations-body">
      <div className="container">
        <div className="f-ai-wrap">
          <AISearch />
        </div>

        {/* ── Controls row ── */}
        <div className="f-controls">
          {/* Category filters */}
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
            {seriesCoursesCount > 0 && (
              <button
                className={`f-filter-btn f-filter-series${seriesOnly ? ' active' : ''}`}
                onClick={() => setSeriesOnly(v => !v)}
              >
                <span className="f-filter-code">06</span>
                {t('seriesFilter')}
                <span className="f-count">{seriesCoursesCount}</span>
              </button>
            )}
          </div>

          {/* Right: sort + search */}
          <div className="f-right-controls">
            <div className="f-sort-group">
              <span className="f-sort-label cat-num">{t('sort')}</span>
              {(['default', 'az', 'za'] as SortMode[]).map(key => (
                <button
                  key={key}
                  className={`f-sort-btn${sort === key ? ' active' : ''}`}
                  onClick={() => setSort(key)}
                >
                  {key === 'default' ? t('sortDefault') : key === 'az' ? t('sortAZ') : t('sortZA')}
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
                placeholder={t('search')}
                className="f-search"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button className="f-clear" onClick={() => setSearch('')} aria-label="Clear search">×</button>
              )}
            </div>
          </div>
        </div>

        {/* ── Results bar ── */}
        <div className="f-results-bar">
          <span className="cat-num">{filtered.length === 1 ? t('count', { n: filtered.length }) : t('countPlural', { n: filtered.length })}</span>
          {search && <span className="cat-num" style={{ color: 'var(--gold)' }}>— &ldquo;{search}&rdquo;</span>}
          {seriesOnly && <span className="cat-num" style={{ color: '#6ab0ff' }}>— {t('seriesOnly')}</span>}
          {sort !== 'default' && <span className="cat-num" style={{ opacity: .45 }}>· {sort === 'az' ? t('sortAZ') : t('sortZA')}</span>}
          {hasActiveFilters && (
            <button className="f-reset-btn" onClick={resetAll}>{t('reset')} ×</button>
          )}
        </div>

        {/* ── Grid ── */}
        <div className="f-grid">
          {filtered.map((course, i) => {
            const si = seriesInfo.get(course.id)
            return (
              <a
                key={course.id}
                href={`/courses/${course.slug}`}
                className={`f-card glass-card${si ? ' f-card-series' : ''}`}
              >
                <div className="f-img-wrap">
                  <CourseThumb imgUrl={course.imgUrl} title={course.title} cat={course.cat} index={i} />
                  <div className="f-card-overlay" />
                  <div className="f-card-labels">
                    <span className="cat-num">MODULE — {String(i + 1).padStart(2, '0')}</span>
                    <span className="cat-num f-cat-label">{course.cat.toUpperCase()}</span>
                  </div>
                  {si && (
                    <div className="f-series-badge">
                      <svg width="6" height="6" viewBox="0 0 6 6" fill="currentColor"><circle cx="3" cy="3" r="3"/></svg>
                      SERIES · {si.position}/{si.total}
                    </div>
                  )}
                </div>
                <div className="f-card-body">
                  {si && <div className="f-series-bar" />}
                  <h3 className="f-card-title">{course.title}</h3>
                  {course.excerptText && <p className="f-card-excerpt">{course.excerptText}…</p>}
                  <div className="f-card-footer">
                    <span className="f-card-link">{t('access')}</span>
                    <StarRating rating={course.publicRating} reviewCount={course.reviewCount} showCount={course.reviewCount > 0} size={13} />
                  </div>
                </div>
              </a>
            )
          })}
        </div>

        {filtered.length === 0 && (
          <div className="f-empty">
            <span className="mono" style={{ fontSize: '10px', letterSpacing: '.2em' }}>{t('empty').toUpperCase()}</span>
            <p>{search ? t('noResultsFor', { q: search }) : t('noResultsEmpty')}</p>
            <button onClick={resetAll} className="btn-outline" style={{ marginTop: 16 }}>
              {t('resetFilters')}
            </button>
          </div>
        )}
      </div>

      <style>{`
        .formations-body { padding: 60px 0 120px; }
        .f-ai-wrap { margin-bottom: 36px; }

        /* Controls */
        .f-controls { display:flex; justify-content:space-between; align-items:flex-start; gap:16px; margin-bottom:20px; flex-wrap:wrap; }
        .f-filters { display:flex; gap:6px; flex-wrap:wrap; flex:1; }
        .f-filter-btn { display:flex; align-items:center; gap:8px; background:transparent; border:1px solid var(--border); border-radius:4px; padding:7px 14px; font-family:var(--MONO); font-size:10px; letter-spacing:.1em; text-transform:uppercase; color:var(--muted); cursor:pointer; transition:border-color .2s,color .2s,background .2s; }
        .f-filter-btn:hover { border-color:var(--border2); color:var(--fg); }
        .f-filter-btn.active { background:rgba(196,150,58,.08); border-color:rgba(196,150,58,.35); color:var(--gold2); }
        .f-filter-series { }
        .f-filter-series.active { background:rgba(58,124,196,.08); border-color:rgba(58,124,196,.35); color:#6ab0ff; }
        .f-filter-code { font-size:9px; opacity:.45; letter-spacing:.05em; }
        .f-count { background:var(--glass2); border-radius:3px; padding:1px 6px; font-size:9px; }
        .f-filter-btn.active .f-count { background:rgba(196,150,58,.15); }
        .f-filter-series.active .f-count { background:rgba(58,124,196,.15); }

        /* Right controls */
        .f-right-controls { display:flex; align-items:center; gap:12px; flex-shrink:0; flex-wrap:wrap; }
        .f-sort-group { display:flex; align-items:center; gap:3px; }
        .f-sort-label { opacity:.4; margin-right:4px; font-size:9px; white-space:nowrap; }
        .f-sort-btn { background:transparent; border:1px solid var(--border); border-radius:4px; padding:6px 10px; font-family:var(--MONO); font-size:9px; letter-spacing:.07em; text-transform:uppercase; color:var(--muted); cursor:pointer; transition:border-color .2s,color .2s,background .2s; white-space:nowrap; }
        .f-sort-btn:hover { border-color:var(--border2); color:var(--fg); }
        .f-sort-btn.active { background:rgba(196,150,58,.08); border-color:rgba(196,150,58,.35); color:var(--gold2); }

        /* Search */
        .f-search-wrap { position:relative; display:flex; align-items:center; }
        .f-search-icon { position:absolute; left:14px; color:var(--muted); pointer-events:none; }
        .f-search { background:transparent; border:1px solid var(--border); border-radius:4px; padding:9px 36px; font-family:var(--MONO); font-size:10px; letter-spacing:.1em; color:var(--fg); width:220px; outline:none; transition:border-color .2s; }
        .f-search:focus { border-color:rgba(196,150,58,.4); }
        .f-search::placeholder { color:var(--dim); text-transform:uppercase; }
        .f-clear { position:absolute; right:12px; background:none; border:none; color:var(--muted); cursor:pointer; font-size:16px; line-height:1; padding:0; transition:color .15s; }
        .f-clear:hover { color:var(--fg); }

        /* Results bar */
        .f-results-bar { display:flex; align-items:center; gap:8px; margin-bottom:28px; padding-bottom:16px; border-bottom:1px solid var(--border); flex-wrap:wrap; }
        .f-reset-btn { margin-left:auto; background:none; border:1px solid var(--border); border-radius:4px; padding:3px 10px; font-family:var(--MONO); font-size:9px; letter-spacing:.08em; color:var(--muted); cursor:pointer; transition:all .2s; }
        .f-reset-btn:hover { border-color:var(--border2); color:var(--fg); }

        /* Grid */
        .f-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:2px; border:1px solid var(--border); border-radius:12px; overflow:hidden; }
        .f-card { display:flex; flex-direction:column; overflow:hidden; text-decoration:none; border-right:1px solid var(--border); border-bottom:1px solid var(--border); background:transparent; transition:background .25s; }
        .f-card:hover { background:var(--glass); }
        .f-card:hover .f-img { transform:scale(1.06); filter:grayscale(0%); }
        .f-card-series { box-shadow: inset 3px 0 0 rgba(58,124,196,.45); }

        /* Thumbnail */
        .f-img-wrap { position:relative; aspect-ratio:16/9; overflow:hidden; background:var(--bg2); }
        .f-img { width:100%; height:100%; object-fit:cover; transition:transform .7s cubic-bezier(.16,1,.3,1),filter .4s; filter:grayscale(15%); }
        .f-img-placeholder { width:100%; height:100%; display:flex; align-items:center; justify-content:center; transition:opacity .3s; }
        .f-card:hover .f-img-placeholder { opacity:.8; }
        .f-thumb-inner { display:flex; flex-direction:column; align-items:center; gap:6px; }
        .f-thumb-num { font-family:var(--MONO); font-size:clamp(20px,4vw,40px); font-weight:400; color:rgba(255,255,255,.1); letter-spacing:-.06em; line-height:1; }
        .f-thumb-cat { font-family:var(--MONO); font-size:8px; letter-spacing:.18em; color:rgba(255,255,255,.2); text-transform:uppercase; }
        .f-card-overlay { position:absolute; inset:0; background:linear-gradient(to top,rgba(5,6,9,.65) 0%,transparent 50%); }
        .f-card-labels { position:absolute; bottom:10px; left:12px; right:12px; display:flex; justify-content:space-between; align-items:flex-end; }
        .f-cat-label { color:var(--gold); }
        .f-series-badge { position:absolute; top:10px; right:10px; display:flex; align-items:center; gap:5px; font-family:var(--MONO); font-size:8px; letter-spacing:.1em; color:#6ab0ff; background:rgba(10,20,40,.75); border:1px solid rgba(58,124,196,.35); border-radius:4px; padding:3px 8px; text-transform:uppercase; backdrop-filter:blur(6px); }

        /* Card body */
        .f-card-body { padding:18px; flex:1; display:flex; flex-direction:column; gap:8px; }
        .f-series-bar { height:2px; background:linear-gradient(90deg, rgba(58,124,196,.5), transparent); border-radius:2px; margin-bottom:2px; }
        .f-card-title { font-family:var(--H); font-size:14px; font-weight:700; letter-spacing:-.02em; line-height:1.3; color:var(--fg); flex:1; }
        .f-card-excerpt { font-size:12px; color:var(--muted); line-height:1.6; }
        .f-card-footer { display:flex; justify-content:space-between; align-items:center; padding-top:10px; border-top:1px solid var(--border); }
        .f-card-link { font-family:var(--MONO); font-size:10px; letter-spacing:.12em; color:var(--gold2); }
        .f-stars { color:var(--gold); font-size:11px; letter-spacing:2px; }

        /* Empty state */
        .f-empty { text-align:center; padding:80px 20px; display:flex; flex-direction:column; align-items:center; gap:16px; }
        .f-empty p { font-size:16px; color:var(--muted); }

        /* Responsive */
        @media(max-width:1100px){ .f-grid { grid-template-columns:repeat(2,1fr); } }
        @media(max-width:900px){
          .f-controls { flex-direction:column; }
          .f-right-controls { width:100%; justify-content:space-between; }
        }
        @media(max-width:640px){
          .f-grid { grid-template-columns:1fr; }
          .f-search { width:100%; }
          .f-right-controls { flex-direction:column; align-items:flex-start; gap:8px; }
          .f-sort-group { gap:2px; }
        }
      `}</style>
    </section>
  )
}

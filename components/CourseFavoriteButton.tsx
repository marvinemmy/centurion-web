'use client'

import { useState } from 'react'

export default function CourseFavoriteButton({ slug, initialFavorited }: { slug: string; initialFavorited: boolean }) {
  const [favorited, setFavorited] = useState(initialFavorited)
  const [loading, setLoading]     = useState(false)

  async function toggle() {
    setLoading(true)
    const res  = await fetch('/api/favorites/course', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug }) })
    const data = await res.json() as { favorited?: boolean }
    if (res.ok) setFavorited(data.favorited ?? false)
    setLoading(false)
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`fav-btn ${favorited ? 'fav-active' : ''}`}
      aria-label={favorited ? 'Remove from favorites' : 'Save to favorites'}
    >
      <span className="fav-icon">{favorited ? '★' : '☆'}</span>
      <span className="fav-label cat-num">{favorited ? 'SAVED' : 'SAVE'}</span>
      <style>{`
        .fav-btn { display: flex; align-items: center; gap: 6px; background: none; border: 1px solid var(--border); border-radius: 100px; padding: 9px 18px; cursor: pointer; transition: border-color .2s, background .2s; }
        .fav-btn:hover { border-color: var(--gold2); background: rgba(196,150,58,.06); }
        .fav-btn:disabled { opacity: .6; cursor: not-allowed; }
        .fav-btn.fav-active { border-color: var(--gold2); background: rgba(196,150,58,.08); }
        .fav-icon { font-size: 16px; color: var(--gold2); line-height: 1; }
        .fav-label { font-size: 10px; color: var(--muted); letter-spacing: .1em; }
        .fav-btn.fav-active .fav-label { color: var(--gold2); }
      `}</style>
    </button>
  )
}

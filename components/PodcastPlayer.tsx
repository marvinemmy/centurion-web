'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import Link from 'next/link'

interface Episode {
  slug: string
  episode_number: number
  episode_title: string
  audio_url: string
  duration_sec: number | null
}

interface Props {
  episodes: Episode[]
  initialSlug?: string
  artworkUrl?: string | null
  seriesTitle: string
  previewMode?: boolean
}

const PREVIEW_LIMIT = 180 // 3 minutes

function fmt(sec: number) {
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function PodcastPlayer({ episodes, initialSlug, artworkUrl, seriesTitle, previewMode = false }: Props) {
  const initIdx = initialSlug ? episodes.findIndex(e => e.slug === initialSlug) : 0
  const [activeIdx, setActiveIdx]   = useState(initIdx < 0 ? 0 : initIdx)
  const [playing, setPlaying]       = useState(false)
  const [current, setCurrent]       = useState(0)
  const [duration, setDuration]     = useState(0)
  const [loading, setLoading]       = useState(false)
  const [volume, setVolume]         = useState(1)
  const [showPaywall, setShowPaywall] = useState(false)
  const audioRef    = useRef<HTMLAudioElement>(null)
  const progRef     = useRef<HTMLDivElement>(null)
  const startedRef  = useRef<Set<string>>(new Set())

  function trackProgress(slug: string, completed: boolean, progressSec = 0) {
    if (previewMode) return
    fetch('/api/podcasts/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ episodeSlug: slug, seriesTitle, completed, progressSec }),
    }).catch(() => {})
  }

  const ep = episodes[activeIdx]

  const triggerPaywall = useCallback(() => {
    const a = audioRef.current
    if (a) { a.pause() }
    setPlaying(false)
    setShowPaywall(true)
  }, [])

  const togglePlay = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    if (previewMode && activeIdx > 0) { triggerPaywall(); return }
    if (playing) {
      a.pause(); setPlaying(false)
    } else {
      a.play().catch(() => {})
      setPlaying(true)
      const slug = episodes[activeIdx]?.slug
      if (slug && !startedRef.current.has(slug)) {
        startedRef.current.add(slug)
        trackProgress(slug, false)
      }
    }
  }, [playing, previewMode, activeIdx, triggerPaywall, episodes])

  const seek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const a = audioRef.current
    if (!a || !progRef.current) return
    const rect = progRef.current.getBoundingClientRect()
    const pct  = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const target = pct * a.duration
    if (previewMode && target >= PREVIEW_LIMIT) { triggerPaywall(); return }
    a.currentTime = target
  }, [previewMode, triggerPaywall])

  const selectEp = useCallback((idx: number) => {
    if (previewMode && idx > 0) { triggerPaywall(); return }
    setActiveIdx(idx)
    setPlaying(false)
    setCurrent(0)
    setTimeout(() => {
      const a = audioRef.current
      if (a) {
        a.load()
        a.play().catch(() => {})
        setPlaying(true)
        const slug = episodes[idx]?.slug
        if (slug && !startedRef.current.has(slug)) {
          startedRef.current.add(slug)
          trackProgress(slug, false)
        }
      }
    }, 50)
  }, [previewMode, triggerPaywall, episodes])

  const skipBackward = () => {
    if (audioRef.current) audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 15)
  }
  const skipForward = () => {
    if (!audioRef.current) return
    const target = Math.min(duration, audioRef.current.currentTime + 30)
    if (previewMode && target >= PREVIEW_LIMIT) { triggerPaywall(); return }
    audioRef.current.currentTime = target
  }

  useEffect(() => {
    const a = audioRef.current
    if (!a) return
    const onTime = () => {
      setCurrent(a.currentTime)
      if (previewMode && a.currentTime >= PREVIEW_LIMIT) triggerPaywall()
    }
    const onMeta = () => setDuration(a.duration || 0)
    const onEnd  = () => {
      setPlaying(false)
      const slug = episodes[activeIdx]?.slug
      if (slug) trackProgress(slug, true, Math.floor(a.duration || 0))
      if (!previewMode && activeIdx < episodes.length - 1) selectEp(activeIdx + 1)
    }
    const onWait  = () => setLoading(true)
    const onReady = () => setLoading(false)
    a.addEventListener('timeupdate', onTime)
    a.addEventListener('loadedmetadata', onMeta)
    a.addEventListener('ended', onEnd)
    a.addEventListener('waiting', onWait)
    a.addEventListener('canplay', onReady)
    return () => {
      a.removeEventListener('timeupdate', onTime)
      a.removeEventListener('loadedmetadata', onMeta)
      a.removeEventListener('ended', onEnd)
      a.removeEventListener('waiting', onWait)
      a.removeEventListener('canplay', onReady)
    }
  }, [activeIdx, episodes.length, selectEp, previewMode, triggerPaywall])

  const pct = duration > 0 ? (Math.min(current, previewMode ? PREVIEW_LIMIT : duration) / duration) * 100 : 0

  return (
    <div className="pp-wrap">
      <audio ref={audioRef} src={ep.audio_url} preload="metadata" />

      {/* Paywall overlay */}
      {showPaywall && (
        <div className="pp-paywall-overlay">
          <div className="pp-paywall-card">
            <div className="pp-paywall-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            </div>
            <span className="pp-paywall-eyebrow">FREE PREVIEW ENDED</span>
            <h2 className="pp-paywall-title">Your 3-minute<br/>preview is over.</h2>
            <p className="pp-paywall-desc">
              Subscribe to unlock every episode, every series,<br className="pp-br-desk"/>
              and the full Marcus Vance course library.
            </p>
            <div className="pp-paywall-actions">
              <Link href="/pricing" className="pp-paywall-cta">
                See plans &amp; pricing →
              </Link>
              <Link href="/login" className="pp-paywall-login">
                Already a member? Sign in
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main player */}
      <div className="pp-player glass-card">
        {artworkUrl && (
          <div className="pp-art">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={artworkUrl} alt={seriesTitle} />
          </div>
        )}
        <div className="pp-center">
          <div className="pp-meta">
            <span className="pp-series cat-num">{seriesTitle}</span>
            <h3 className="pp-title">Ep.{ep.episode_number} — {ep.episode_title}</h3>
            {previewMode && (
              <span className="pp-preview-badge">FREE PREVIEW · 3 MIN</span>
            )}
          </div>

          {/* Progress bar */}
          <div className="pp-progress" ref={progRef} onClick={seek}>
            <div className="pp-track" />
            <div className="pp-fill" style={{ width: `${pct}%` }} />
            <div className="pp-thumb" style={{ left: `${pct}%` }} />
            {previewMode && duration > 0 && (
              <div className="pp-preview-limit" style={{ left: `${(PREVIEW_LIMIT / duration) * 100}%` }} />
            )}
          </div>

          <div className="pp-times">
            <span>{fmt(current)}</span>
            <span>{previewMode ? '3:00 preview' : duration > 0 ? fmt(duration) : ep.duration_sec ? fmt(ep.duration_sec) : ''}</span>
          </div>

          {/* Controls */}
          <div className="pp-controls">
            <button className="pp-btn-sm" onClick={skipBackward} title="-15s">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.5"/>
              </svg>
              <span className="pp-skip-label">15</span>
            </button>

            <button className="pp-btn-play" onClick={togglePlay} disabled={loading}>
              {loading ? (
                <div className="pp-spinner" />
              ) : playing ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              )}
            </button>

            <button className="pp-btn-sm" onClick={skipForward} title="+30s">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-.49-3.5"/>
              </svg>
              <span className="pp-skip-label">30</span>
            </button>

            <div className="pp-vol">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M11 5L6 9H2v6h4l5 4V5zM19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              <input
                type="range" min="0" max="1" step="0.05"
                value={volume}
                onChange={e => {
                  const v = parseFloat(e.target.value)
                  setVolume(v)
                  if (audioRef.current) audioRef.current.volume = v
                }}
                className="pp-vol-range"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Episode list */}
      <div className="pp-list">
        {episodes.map((e, i) => {
          const locked = previewMode && i > 0
          return (
            <button
              key={e.slug}
              className={`pp-ep${i === activeIdx ? ' active' : ''}${locked ? ' locked' : ''}`}
              onClick={() => selectEp(i)}
            >
              <span className="pp-ep-num cat-num">Ep.{e.episode_number}</span>
              <span className="pp-ep-title">{e.episode_title}</span>
              {locked ? (
                <span className="pp-ep-lock" aria-label="Members only">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
              ) : (
                <>
                  {e.duration_sec && <span className="pp-ep-dur">{fmt(e.duration_sec)}</span>}
                  {i === activeIdx && playing && <span className="pp-ep-playing">▶</span>}
                </>
              )}
            </button>
          )
        })}
      </div>

      <style>{`
        .pp-wrap { display: flex; flex-direction: column; gap: 24px; position: relative; }

        /* Paywall overlay */
        .pp-paywall-overlay {
          position: fixed; inset: 0; z-index: 999;
          background: rgba(0, 0, 0, 0.55);
          backdrop-filter: blur(12px) saturate(0.8);
          -webkit-backdrop-filter: blur(12px) saturate(0.8);
          display: flex; align-items: center; justify-content: center;
          padding: 24px;
          animation: pp-fade-in .35s cubic-bezier(.16,1,.3,1);
        }
        @keyframes pp-fade-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        .pp-paywall-card {
          background: rgba(10, 10, 10, 0.88);
          border: 1px solid rgba(196, 150, 58, 0.28);
          border-radius: 20px;
          padding: 48px 40px;
          max-width: 480px;
          width: 100%;
          text-align: center;
          box-shadow: 0 32px 80px rgba(0,0,0,.6), 0 0 0 1px rgba(196,150,58,.08), inset 0 1px 0 rgba(255,255,255,.04);
          animation: pp-card-in .4s cubic-bezier(.16,1,.3,1);
        }
        @keyframes pp-card-in {
          from { opacity: 0; transform: translateY(24px) scale(.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .pp-paywall-icon {
          width: 64px; height: 64px; border-radius: 50%;
          background: linear-gradient(135deg, rgba(196,150,58,.18), rgba(232,184,75,.06));
          border: 1px solid rgba(196,150,58,.3);
          display: flex; align-items: center; justify-content: center;
          color: var(--gold2); margin: 0 auto 20px;
        }
        .pp-paywall-eyebrow {
          display: block; font-size: 9px; letter-spacing: .14em;
          color: var(--gold2); margin-bottom: 14px;
        }
        .pp-paywall-title {
          font-family: var(--H); font-size: clamp(28px, 5vw, 40px);
          font-weight: 900; letter-spacing: -0.045em; line-height: 1.05;
          color: var(--fg); margin-bottom: 18px;
        }
        .pp-paywall-desc {
          font-size: 14px; color: var(--fg2); line-height: 1.6;
          margin-bottom: 32px;
        }
        .pp-br-desk { display: none; }
        @media (min-width: 480px) { .pp-br-desk { display: inline; } }
        .pp-paywall-actions {
          display: flex; flex-direction: column; align-items: center; gap: 14px;
        }
        .pp-paywall-cta {
          display: inline-flex; align-items: center; justify-content: center;
          padding: 14px 32px; border-radius: 10px;
          background: linear-gradient(135deg, var(--gold), var(--gold2));
          color: #000; font-family: var(--MONO); font-size: 12px;
          font-weight: 700; letter-spacing: .06em; text-decoration: none;
          width: 100%; max-width: 280px;
          transition: opacity .2s, transform .2s;
          box-shadow: 0 8px 24px rgba(196,150,58,.25);
        }
        .pp-paywall-cta:hover { opacity: .9; transform: translateY(-1px); }
        .pp-paywall-login {
          font-size: 12px; color: var(--muted); text-decoration: none;
          transition: color .2s;
        }
        .pp-paywall-login:hover { color: var(--fg); }

        /* Player card */
        .pp-player { display: flex; gap: 28px; padding: 32px; align-items: flex-start; }
        .pp-art { flex-shrink: 0; width: 100px; height: 100px; border-radius: 12px; overflow: hidden; border: 1px solid var(--border); }
        .pp-art img { width: 100%; height: 100%; object-fit: cover; }
        .pp-center { flex: 1; display: flex; flex-direction: column; gap: 16px; min-width: 0; }
        .pp-meta { display: flex; flex-direction: column; gap: 4px; }
        .pp-series { font-size: 9px; letter-spacing: .12em; color: var(--gold2); }
        .pp-title { font-family: var(--H); font-size: 16px; font-weight: 800; letter-spacing: -.02em; color: var(--fg); line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .pp-preview-badge {
          display: inline-block; font-family: var(--MONO); font-size: 8px;
          letter-spacing: .1em; color: var(--gold2);
          background: rgba(196,150,58,.08); border: 1px solid rgba(196,150,58,.2);
          padding: 3px 8px; border-radius: 100px; width: fit-content;
        }

        /* Progress */
        .pp-progress { position: relative; height: 28px; display: flex; align-items: center; cursor: pointer; }
        .pp-track { position: absolute; left: 0; right: 0; height: 3px; background: var(--border); border-radius: 3px; }
        .pp-fill { position: absolute; left: 0; height: 3px; background: linear-gradient(90deg, var(--gold), var(--gold2)); border-radius: 3px; transition: width .1s linear; }
        .pp-thumb { position: absolute; width: 12px; height: 12px; background: var(--gold2); border-radius: 50%; transform: translate(-50%, -50%); top: 50%; box-shadow: 0 0 0 3px rgba(196,150,58,.2); transition: left .1s linear; }
        .pp-preview-limit {
          position: absolute; width: 2px; height: 14px; background: rgba(196,150,58,.5);
          border-radius: 2px; transform: translateX(-50%); top: 50%; margin-top: -7px;
        }
        .pp-times { display: flex; justify-content: space-between; font-family: var(--MONO); font-size: 10px; color: var(--muted); margin-top: -8px; }

        /* Controls */
        .pp-controls { display: flex; align-items: center; gap: 16px; }
        .pp-btn-sm { background: none; border: 1px solid var(--border); border-radius: 8px; padding: 8px 10px; color: var(--muted); cursor: pointer; display: flex; align-items: center; gap: 4px; transition: color .2s, border-color .2s; }
        .pp-btn-sm:hover { color: var(--fg); border-color: var(--gold2); }
        .pp-skip-label { font-family: var(--MONO); font-size: 9px; }
        .pp-btn-play { width: 48px; height: 48px; border-radius: 50%; background: linear-gradient(135deg, var(--gold), var(--gold2)); border: none; color: #000; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: transform .15s, opacity .2s; flex-shrink: 0; }
        .pp-btn-play:hover { transform: scale(1.06); }
        .pp-btn-play:disabled { opacity: .5; }
        .pp-spinner { width: 18px; height: 18px; border: 2px solid rgba(0,0,0,.3); border-top-color: #000; border-radius: 50%; animation: pp-spin .7s linear infinite; }
        @keyframes pp-spin { to { transform: rotate(360deg); } }
        .pp-vol { display: flex; align-items: center; gap: 8px; margin-left: auto; color: var(--muted); }
        .pp-vol-range { width: 72px; accent-color: var(--gold2); cursor: pointer; }

        /* Episode list */
        .pp-list { border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
        .pp-ep { width: 100%; display: flex; align-items: center; gap: 16px; padding: 16px 20px; background: none; border: none; border-bottom: 1px solid var(--border); cursor: pointer; text-align: left; color: var(--fg2); transition: background .2s; }
        .pp-ep:last-child { border-bottom: none; }
        .pp-ep:hover { background: var(--glass); }
        .pp-ep.active { background: rgba(196,150,58,.06); color: var(--fg); }
        .pp-ep.locked { opacity: .45; cursor: pointer; }
        .pp-ep.locked:hover { background: var(--glass); opacity: .65; }
        .pp-ep-num { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); flex-shrink: 0; }
        .pp-ep-title { font-size: 13px; font-weight: 500; flex: 1; line-height: 1.4; }
        .pp-ep.active .pp-ep-title { color: var(--gold2); font-weight: 700; }
        .pp-ep-dur { font-family: var(--MONO); font-size: 10px; color: var(--muted); flex-shrink: 0; }
        .pp-ep-playing { color: var(--gold2); font-size: 10px; flex-shrink: 0; }
        .pp-ep-lock { color: var(--muted); flex-shrink: 0; display: flex; align-items: center; }

        @media (max-width: 640px) {
          .pp-player { flex-direction: column; padding: 20px; }
          .pp-art { width: 72px; height: 72px; }
          .pp-vol { display: none; }
          .pp-title { white-space: normal; overflow: hidden; text-overflow: unset; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
          .pp-ep-title { white-space: normal; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
          .pp-paywall-card { padding: 36px 24px; }
          .pp-paywall-title { font-size: 28px; }
          .pp-paywall-desc { font-size: 13px; }
        }
      `}</style>
    </div>
  )
}

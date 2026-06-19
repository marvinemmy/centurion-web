'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'

interface APKInfo {
  available: boolean
  size_mb?: number
  updated_at?: number
  url?: string
}

function fmt(ts: number) {
  return new Date(ts * 1000).toLocaleString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function APKPage() {
  const [info, setInfo] = useState<APKInfo | null>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const versionRef = useRef<HTMLInputElement>(null)

  async function loadInfo() {
    try {
      const r = await fetch('/api/elise-admin/apk/info')
      setInfo(await r.json())
    } catch (e) { setError(String(e)) }
  }

  useEffect(() => { loadInfo() }, [])

  async function handleUpload() {
    const file = fileRef.current?.files?.[0]
    if (!file) { setError('Sélectionne un fichier .apk'); return }
    if (!file.name.endsWith('.apk')) { setError('Le fichier doit être un .apk'); return }

    setUploading(true)
    setError(null)
    setProgress(`Envoi de ${(file.size / 1048576).toFixed(1)} MB…`)

    const form = new FormData()
    form.append('file', file)
    if (versionRef.current?.value) form.append('version', versionRef.current.value)

    try {
      const r = await fetch('/api/elise-admin/apk/upload', { method: 'POST', body: form })
      const d = await r.json()
      if (!r.ok) throw new Error(d.detail || JSON.stringify(d))
      setProgress(`Succès ! ${d.size_mb} MB uploadé → ${d.url}`)
      await loadInfo()
    } catch (e) {
      setError(String(e))
      setProgress(null)
    } finally {
      setUploading(false)
    }
  }

  return (
    <>
      <div className="apk-head">
        <Link href="/admin/elise" className="apk-back">← Command Center</Link>
        <h1 className="apk-title">APK Distribution</h1>
        <p className="apk-sub">Gestion du build Android distribué via Render.com</p>
      </div>

      {error && <div className="apk-error">{error}</div>}

      {/* Statut actuel */}
      <div className="glass-card apk-status">
        <div className="apk-card-title">APK en production</div>
        {info === null && <div className="apk-loading">Chargement…</div>}
        {info?.available === false && <div className="apk-none">Aucun APK disponible sur le serveur.</div>}
        {info?.available && (
          <div className="apk-info-grid">
            <div className="apk-info-row">
              <span className="apk-info-label">Statut</span>
              <span className="apk-badge-ok">● Disponible</span>
            </div>
            <div className="apk-info-row">
              <span className="apk-info-label">Taille</span>
              <span className="apk-info-val">{info.size_mb} MB</span>
            </div>
            <div className="apk-info-row">
              <span className="apk-info-label">Mis à jour</span>
              <span className="apk-info-val">{info.updated_at ? fmt(info.updated_at) : '—'}</span>
            </div>
            <div className="apk-info-row">
              <span className="apk-info-label">URL téléchargement</span>
              <a href={info.url} target="_blank" rel="noopener" className="apk-url">{info.url}</a>
            </div>
          </div>
        )}
      </div>

      {/* Upload nouveau build */}
      <div className="glass-card apk-upload">
        <div className="apk-card-title">Déployer un nouveau build</div>
        <p className="apk-upload-desc">
          L'APK actuel sera archivé (3 versions max conservées). Le nouveau sera immédiatement servi depuis{' '}
          <code>/download/marcus-vance-latest.apk</code>.
        </p>
        <div className="apk-upload-form">
          <label className="apk-file-label">
            <input ref={fileRef} type="file" accept=".apk" className="apk-file-input" />
            <span className="apk-file-btn">Choisir un .apk</span>
            <span className="apk-file-hint" id="apk-filename">Aucun fichier sélectionné</span>
          </label>
          <input
            ref={versionRef}
            type="text"
            placeholder="Version (ex: 1.5.0)"
            className="apk-version-input"
          />
          <button
            className="apk-upload-btn"
            onClick={handleUpload}
            disabled={uploading}
          >
            {uploading ? 'Upload en cours…' : '↑ Déployer l\'APK'}
          </button>
        </div>
        {progress && <div className="apk-progress">{progress}</div>}
      </div>

      <style>{`
        .apk-head { margin-bottom:32px; }
        .apk-back { font-family:var(--MONO); font-size:10px; letter-spacing:.12em; color:var(--muted); text-decoration:none; display:block; margin-bottom:8px; }
        .apk-back:hover { color:var(--gold2); }
        .apk-title { font-family:var(--H); font-size:clamp(24px,3vw,36px); font-weight:900; letter-spacing:-.04em; margin:0 0 4px; }
        .apk-sub { font-size:13px; color:var(--muted); }
        .apk-error { background:rgba(239,68,68,.08); border:1px solid rgba(239,68,68,.25); color:#f87171; padding:12px 16px; border-radius:8px; font-size:13px; margin-bottom:16px; }
        .apk-status { padding:24px; margin-bottom:20px; }
        .apk-card-title { font-family:var(--MONO); font-size:9px; letter-spacing:.18em; text-transform:uppercase; color:var(--muted); margin-bottom:20px; }
        .apk-loading, .apk-none { font-size:13px; color:var(--muted); }
        .apk-badge-ok { font-family:var(--MONO); font-size:11px; color:#22c55e; }
        .apk-info-grid { display:flex; flex-direction:column; gap:0; border:1px solid var(--border); border-radius:8px; overflow:hidden; }
        .apk-info-row { display:flex; justify-content:space-between; align-items:center; padding:12px 16px; border-bottom:1px solid var(--border); font-size:13px; }
        .apk-info-row:last-child { border-bottom:none; }
        .apk-info-label { font-family:var(--MONO); font-size:10px; color:var(--muted); letter-spacing:.06em; }
        .apk-info-val { font-family:var(--MONO); font-size:13px; color:var(--fg); }
        .apk-url { font-family:var(--MONO); font-size:11px; color:var(--gold2); text-decoration:none; word-break:break-all; }
        .apk-url:hover { text-decoration:underline; }
        .apk-upload { padding:24px; }
        .apk-upload-desc { font-size:13px; color:var(--muted); margin-bottom:20px; line-height:1.6; }
        .apk-upload-desc code { font-family:var(--MONO); font-size:11px; background:rgba(255,255,255,.06); padding:2px 6px; border-radius:4px; color:var(--fg2); }
        .apk-upload-form { display:flex; flex-wrap:wrap; align-items:center; gap:12px; }
        .apk-file-label { display:flex; align-items:center; gap:10px; cursor:pointer; }
        .apk-file-input { display:none; }
        .apk-file-btn { font-family:var(--MONO); font-size:10px; letter-spacing:.08em; background:none; border:1px solid var(--border); color:var(--fg2); padding:9px 16px; border-radius:6px; cursor:pointer; transition:border-color .2s; }
        .apk-file-btn:hover { border-color:var(--gold2); color:var(--gold2); }
        .apk-file-hint { font-size:11px; color:var(--muted); font-family:var(--MONO); }
        .apk-version-input { background:rgba(255,255,255,.04); border:1px solid var(--border); color:var(--fg); padding:9px 12px; border-radius:6px; font-size:12px; font-family:var(--MONO); width:160px; }
        .apk-upload-btn { font-family:var(--MONO); font-size:10px; letter-spacing:.1em; background:rgba(196,150,58,.1); border:1px solid rgba(196,150,58,.4); color:var(--gold2); padding:10px 20px; border-radius:6px; cursor:pointer; transition:all .2s; }
        .apk-upload-btn:hover:not(:disabled) { background:rgba(196,150,58,.18); }
        .apk-upload-btn:disabled { opacity:.4; cursor:default; }
        .apk-progress { margin-top:16px; font-family:var(--MONO); font-size:12px; color:#22c55e; padding:12px 16px; background:rgba(34,197,94,.06); border:1px solid rgba(34,197,94,.2); border-radius:6px; }
      `}</style>
    </>
  )
}

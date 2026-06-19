import { eliseAdmin } from '@/lib/elise-admin'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Élise — Funnel' }
export const dynamic = 'force-dynamic'

interface FunnelStats {
  total_installs?: number; total_users?: number; total_purchasers?: number
  conversion_rate?: number; avg_days_to_convert?: number; revenue_total?: number
}
interface Purchaser {
  email: string; first_name: string; last_name: string; phone: string
  country: string; city: string; language: string; plan: string
  product_type: string; price_usd: number
  device_model: string; device_brand: string; device_memory_mb: number
  days_since_install: number; sessions_before_buy: number
  content_views_before: number; courses_unlocked: number
  score_at_purchase: number; purchased_at: string
  referrer: string; installed_at: string
  token: string; platform: string
}
interface PurchasersResp { total: number; purchasers: Purchaser[] }
interface EventCount { event: string; cnt: number; unique_users: number }
interface EventRecent { event: string; properties: string; created_at: string; email: string; first_name: string; country: string }
interface FunnelEvents { event_counts: EventCount[]; recent: EventRecent[] }

function fmt(d: string) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: '2-digit' })
}

export default async function FunnelPage() {
  let funnel: FunnelStats = {}
  let purchasers: PurchasersResp = { total: 0, purchasers: [] }
  let events: FunnelEvents = { event_counts: [], recent: [] }
  let error: string | null = null

  try {
    ;[funnel, purchasers, events] = await Promise.all([
      eliseAdmin<FunnelStats>('funnel'),
      eliseAdmin<PurchasersResp>('purchasers?limit=500'),
      eliseAdmin<FunnelEvents>('funnel/events?limit=200'),
    ])
  } catch (e) { error = String(e) }

  const byProduct: Record<string, number> = {}
  purchasers.purchasers.forEach(p => {
    byProduct[p.product_type] = (byProduct[p.product_type] ?? 0) + 1
  })
  const byCountry: Record<string, number> = {}
  purchasers.purchasers.forEach(p => {
    if (p.country) byCountry[p.country] = (byCountry[p.country] ?? 0) + 1
  })
  const countriesTop = Object.entries(byCountry).sort((a, b) => b[1] - a[1]).slice(0, 10)

  const totalRevenue = purchasers.purchasers.reduce((a, p) => a + (p.price_usd || 0), 0)
  const avgDays = purchasers.purchasers.filter(p => p.days_since_install != null).reduce((a, p, _, arr) => a + p.days_since_install / arr.length, 0)
  const avgSessions = purchasers.purchasers.filter(p => p.sessions_before_buy != null).reduce((a, p, _, arr) => a + p.sessions_before_buy / arr.length, 0)

  return (
    <>
      <div className="fn-head">
        <Link href="/admin/elise" className="fn-back">← Command Center</Link>
        <h1 className="fn-title">Funnel</h1>
        <p className="fn-sub">Install → Achat · {purchasers.total} acheteurs · {totalRevenue.toFixed(0)} $ revenu total</p>
      </div>

      {error && <div className="fn-error">{error}</div>}

      <div className="fn-kpis">
        {[
          { l: 'Acheteurs', v: purchasers.total },
          { l: 'Revenu total', v: `$${totalRevenue.toFixed(0)}` },
          { l: 'Jours avg avant achat', v: avgDays ? avgDays.toFixed(1) : '—' },
          { l: 'Sessions avg avant achat', v: avgSessions ? avgSessions.toFixed(1) : '—' },
        ].map((k, i) => (
          <div key={i} className="glass-card fn-kpi">
            <div className="fn-kpi-val">{k.v}</div>
            <div className="fn-kpi-label">{k.l}</div>
          </div>
        ))}
      </div>

      <div className="fn-two-col">
        {/* Par produit */}
        <div className="glass-card fn-card">
          <div className="fn-card-title">Par produit</div>
          {Object.entries(byProduct).sort((a, b) => b[1] - a[1]).map(([p, n]) => (
            <div key={p} className="fn-bar-row">
              <span className="fn-bar-label">{p}</span>
              <div className="fn-bar-wrap">
                <div className="fn-bar" style={{ width: `${Math.round(n / purchasers.total * 100)}%` }} />
              </div>
              <span className="fn-num">{n}</span>
            </div>
          ))}
        </div>

        {/* Par pays */}
        <div className="glass-card fn-card">
          <div className="fn-card-title">Par pays (top 10)</div>
          {countriesTop.map(([c, n]) => (
            <div key={c} className="fn-bar-row">
              <span className="fn-bar-label">{c}</span>
              <div className="fn-bar-wrap">
                <div className="fn-bar" style={{ width: `${Math.round(n / purchasers.total * 100)}%` }} />
              </div>
              <span className="fn-num">{n}</span>
            </div>
          ))}
        </div>

        {/* Events funnel */}
        <div className="glass-card fn-card">
          <div className="fn-card-title">Events funnel</div>
          {events.event_counts.map(e => (
            <div key={e.event} className="fn-bar-row">
              <span className="fn-bar-label fn-event">{e.event}</span>
              <span className="fn-num">{e.cnt} <span className="fn-muted">({e.unique_users} uniq.)</span></span>
            </div>
          ))}
        </div>
      </div>

      {/* Table acheteurs */}
      <div className="fn-section-title">Acheteurs ({purchasers.total})</div>
      <div className="fn-table-wrap">
        <table className="fn-table">
          <thead>
            <tr>
              <th>Utilisateur</th>
              <th>Localisation</th>
              <th>Produit</th>
              <th>Prix</th>
              <th>Appareil</th>
              <th>Jours avant achat</th>
              <th>Sessions avant</th>
              <th>Score contrib.</th>
              <th>Référent</th>
              <th>Install</th>
              <th>Achat</th>
            </tr>
          </thead>
          <tbody>
            {purchasers.purchasers.map((p, i) => (
              <tr key={i}>
                <td>
                  <div className="fn-name">{[p.first_name, p.last_name].filter(Boolean).join(' ') || '—'}</div>
                  <div className="fn-email">{p.email}</div>
                  {p.phone && <div className="fn-meta">{p.phone}</div>}
                </td>
                <td>
                  <div className="fn-loc">{[p.city, p.country].filter(Boolean).join(', ') || '—'}</div>
                  {p.language && <div className="fn-meta">{p.language}</div>}
                </td>
                <td><span className={`fn-product fn-product--${p.product_type}`}>{p.product_type}</span></td>
                <td className="fn-num">{p.price_usd ? `$${p.price_usd}` : '—'}</td>
                <td>
                  <div className="fn-device">{[p.device_brand, p.device_model].filter(Boolean).join(' ') || '—'}</div>
                  {p.device_memory_mb > 0 && <div className="fn-meta">{Math.round(p.device_memory_mb / 1024)}GB</div>}
                  {p.platform && <div className="fn-meta">{p.platform}</div>}
                </td>
                <td className="fn-num">{p.days_since_install ?? '—'}</td>
                <td className="fn-num">{p.sessions_before_buy ?? '—'}</td>
                <td className="fn-num">{p.score_at_purchase ?? '—'}</td>
                <td className="fn-meta">{p.referrer || '—'}</td>
                <td className="fn-meta">{fmt(p.installed_at)}</td>
                <td className="fn-meta">{fmt(p.purchased_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Events récents */}
      <div className="fn-section-title" style={{ marginTop: 40 }}>Events récents</div>
      <div className="fn-table-wrap">
        <table className="fn-table">
          <thead><tr><th>Event</th><th>Utilisateur</th><th>Pays</th><th>Propriétés</th><th>Date</th></tr></thead>
          <tbody>
            {events.recent.map((e, i) => (
              <tr key={i}>
                <td><span className="fn-event-tag">{e.event}</span></td>
                <td>
                  <div className="fn-name">{e.first_name || '—'}</div>
                  <div className="fn-email">{e.email}</div>
                </td>
                <td className="fn-meta">{e.country || '—'}</td>
                <td className="fn-props">{e.properties || '—'}</td>
                <td className="fn-meta">{fmt(e.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <style>{`
        .fn-head { margin-bottom:32px; }
        .fn-back { font-family:var(--MONO); font-size:10px; letter-spacing:.12em; color:var(--muted); text-decoration:none; display:block; margin-bottom:8px; }
        .fn-back:hover { color:var(--gold2); }
        .fn-title { font-family:var(--H); font-size:clamp(24px,3vw,36px); font-weight:900; letter-spacing:-.04em; margin:0 0 4px; }
        .fn-sub { font-size:13px; color:var(--muted); }
        .fn-error { background:rgba(239,68,68,.08); border:1px solid rgba(239,68,68,.25); color:#f87171; padding:12px 16px; border-radius:8px; font-size:13px; margin-bottom:16px; }
        .fn-kpis { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:28px; }
        .fn-kpi { padding:20px; }
        .fn-kpi-val { font-family:var(--MONO); font-size:26px; letter-spacing:-.04em; color:var(--fg); margin-bottom:4px; }
        .fn-kpi-label { font-family:var(--H); font-size:11px; color:var(--muted); }
        .fn-two-col { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; margin-bottom:36px; }
        .fn-card { padding:20px; }
        .fn-card-title { font-family:var(--MONO); font-size:9px; letter-spacing:.15em; text-transform:uppercase; color:var(--muted); margin-bottom:16px; }
        .fn-bar-row { display:flex; align-items:center; gap:10px; margin-bottom:10px; }
        .fn-bar-label { font-family:var(--MONO); font-size:10px; color:var(--fg2); min-width:90px; flex-shrink:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .fn-event { min-width:140px !important; }
        .fn-bar-wrap { flex:1; height:4px; background:rgba(255,255,255,.06); border-radius:2px; overflow:hidden; }
        .fn-bar { height:100%; background:rgba(196,150,58,.5); border-radius:2px; min-width:2px; }
        .fn-num { font-family:var(--MONO); font-size:12px; color:var(--gold2); white-space:nowrap; }
        .fn-muted { color:var(--muted); font-size:10px; }
        .fn-section-title { font-family:var(--MONO); font-size:9px; letter-spacing:.2em; text-transform:uppercase; color:var(--gold2); margin-bottom:12px; }
        .fn-table-wrap { overflow-x:auto; border:1px solid var(--border); border-radius:8px; margin-bottom:8px; }
        .fn-table { width:100%; border-collapse:collapse; font-size:12px; }
        .fn-table th { font-family:var(--MONO); font-size:8px; letter-spacing:.1em; text-transform:uppercase; color:var(--muted); padding:10px 14px; text-align:left; border-bottom:1px solid var(--border); background:rgba(255,255,255,.02); white-space:nowrap; }
        .fn-table td { padding:10px 14px; border-bottom:1px solid rgba(255,255,255,.04); vertical-align:top; }
        .fn-table tr:last-child td { border-bottom:none; }
        .fn-table tr:hover td { background:rgba(255,255,255,.02); }
        .fn-name { font-size:12px; color:var(--fg); font-weight:500; }
        .fn-email { font-size:10px; color:var(--muted); font-family:var(--MONO); }
        .fn-loc { font-size:12px; color:var(--fg2); }
        .fn-meta { font-size:10px; color:var(--muted); font-family:var(--MONO); margin-top:2px; }
        .fn-device { font-size:11px; color:var(--fg2); }
        .fn-props { font-size:10px; color:var(--muted); font-family:var(--MONO); max-width:200px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .fn-product { font-family:var(--MONO); font-size:9px; padding:2px 8px; border-radius:100px; border:1px solid; white-space:nowrap; }
        .fn-product--unlimited { color:var(--gold2); border-color:rgba(196,150,58,.35); background:rgba(196,150,58,.08); }
        .fn-product--gems_5, .fn-product--gems_10, .fn-product--gems_20, .fn-product--gems_50 { color:#a78bfa; border-color:rgba(167,139,250,.35); background:rgba(167,139,250,.06); }
        .fn-event-tag { font-family:var(--MONO); font-size:9px; padding:2px 8px; border-radius:4px; background:rgba(255,255,255,.04); color:var(--fg2); border:1px solid var(--border); }
        @media(max-width:1100px){ .fn-two-col{grid-template-columns:repeat(2,1fr)} .fn-kpis{grid-template-columns:repeat(2,1fr)} }
        @media(max-width:700px){ .fn-two-col{grid-template-columns:1fr} }
      `}</style>
    </>
  )
}

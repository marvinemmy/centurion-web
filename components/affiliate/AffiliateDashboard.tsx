'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useCurrency } from '@/components/CurrencyProvider'

interface AffiliateInfo {
  name:           string
  email:          string
  affiliateCode:  string
  commissionRate: number
  wiseConfigured: boolean
}

interface Stats {
  conversions:       number
  pendingCommission: number
  paidCommission:    number
  balanceUsd:        number
  totalEarned:       number
}

interface Commission {
  ref:           string
  commissionUsd: number
  status:        string
  holdUntil:     string
  createdAt:     string
}

interface Props {
  affiliate:         AffiliateInfo | null
  bankStatus:        'none' | 'pending' | 'approved' | 'rejected'
  onboardUrl:        string
  referralUrl:       string
  stats:             Stats
  recentCommissions: Commission[]
}

const STATUS_COLORS: Record<string, string> = {
  pending:   'var(--muted)',
  approved:  'var(--gold2)',
  paid:      '#4ade80',
  cancelled: '#f87171',
}

const STATUS_LABELS: Record<string, string> = {
  pending:   'En attente (J+31)',
  approved:  'Approuvée',
  paid:      'Payée',
  cancelled: 'Annulée',
}

function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
}

// ── Compte en cours de configuration (très rare) ─────────────
function AccountSetting() {
  return (
    <>
      <div className="aff-head">
        <div>
          <h1 className="db-page-title">Programme Affilié</h1>
          <p className="db-page-sub">Ton lien de parrainage est en cours de génération…</p>
        </div>
      </div>
      <div className="glass-card" style={{ padding: '40px 32px', textAlign: 'center', maxWidth: 520 }}>
        <div style={{ width: 36, height: 36, border: '3px solid rgba(196,150,58,.3)', borderTopColor: 'var(--gold2)', borderRadius: '50%', animation: 'spin .8s linear infinite', margin: '0 auto 20px' }} />
        <div style={{ fontFamily: 'var(--H)', fontSize: 18, fontWeight: 800, marginBottom: 8 }}>
          Configuration en cours
        </div>
        <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.7 }}>
          Ton code affilié est en cours de génération. Recharge la page dans quelques instants.
        </p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <style>{baseStyles}</style>
    </>
  )
}

// ── Bannière statut coordonnées bancaires ─────────────────────
function BankBanner({ status, onboardUrl }: { status: string; onboardUrl: string }) {
  if (status === 'approved') return null

  const configs = {
    none: {
      bg:    'rgba(245,158,11,.08)',
      border:'rgba(245,158,11,.25)',
      color: '#fbbf24',
      icon:  '🏦',
      title: 'Ajoute tes coordonnées bancaires',
      desc:  'Pour recevoir tes commissions via Wise, tu dois soumettre tes coordonnées bancaires. Marcus les validera dans les 48h.',
      cta:   'Ajouter mes coordonnées →',
    },
    pending: {
      bg:    'rgba(59,130,246,.08)',
      border:'rgba(59,130,246,.25)',
      color: '#60a5fa',
      icon:  '⏳',
      title: 'Coordonnées en cours de validation',
      desc:  'Tes informations bancaires ont été reçues. Marcus les validera dans les 48h et configurera ton paiement Wise.',
      cta:   'Modifier mes coordonnées →',
    },
    rejected: {
      bg:    'rgba(239,68,68,.08)',
      border:'rgba(239,68,68,.25)',
      color: '#f87171',
      icon:  '❌',
      title: 'Coordonnées rejetées — action requise',
      desc:  'Tes informations n\'ont pas pu être validées. Merci de les soumettre à nouveau avec les bonnes informations.',
      cta:   'Resoumettre mes coordonnées →',
    },
  }

  const cfg = configs[status as keyof typeof configs] ?? configs.none

  return (
    <a
      href={onboardUrl}
      target="_blank"
      rel="noreferrer"
      style={{
        display:      'block',
        background:   cfg.bg,
        border:       `1px solid ${cfg.border}`,
        borderRadius: 10,
        padding:      '16px 20px',
        marginBottom: 32,
        textDecoration: 'none',
        transition:   'opacity .2s',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <span style={{ fontSize: 22, flexShrink: 0 }}>{cfg.icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'var(--H)', fontWeight: 700, fontSize: 14, color: cfg.color, marginBottom: 4 }}>
            {cfg.title}
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5, marginBottom: 10 }}>
            {cfg.desc}
          </div>
          <span style={{ fontFamily: 'var(--MONO)', fontSize: 10, letterSpacing: '.08em', color: cfg.color }}>
            {cfg.cta}
          </span>
        </div>
      </div>
    </a>
  )
}

// ── Dashboard principal ───────────────────────────────────────
export default function AffiliateDashboard({
  affiliate,
  bankStatus,
  onboardUrl,
  referralUrl,
  stats,
  recentCommissions,
}: Props) {
  const { format } = useCurrency()
  const [copied, setCopied] = useState(false)
  const [codeCopied, setCodeCopied] = useState(false)

  if (!affiliate) return <AccountSetting />

  const qrUrl = referralUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(referralUrl)}&size=180x180&bgcolor=050609&color=C4963A&qzone=2&format=png`
    : null

  async function copyLink() {
    await navigator.clipboard.writeText(referralUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function copyCode() {
    await navigator.clipboard.writeText(affiliate!.affiliateCode)
    setCodeCopied(true)
    setTimeout(() => setCodeCopied(false), 2000)
  }

  const ratePercent = Math.round((affiliate.commissionRate ?? 0.40) * 100)

  return (
    <>
      <div className="aff-head">
        <div>
          <h1 className="db-page-title">Programme Affilié</h1>
          <p className="db-page-sub">Gagne {ratePercent}% de commission sur chaque vente via ton code.</p>
        </div>
        <Link href="/affiliate/invite" className="btn-gold" style={{ fontSize: 13, padding: '11px 24px' }}>
          Inviter des contacts →
        </Link>
      </div>

      {/* Bannière bancaire */}
      <BankBanner status={bankStatus} onboardUrl={onboardUrl} />

      {/* Stats */}
      <div className="aff-stats">
        {[
          { label: 'Ventes générées',  value: stats.conversions,                      sub: 'Via ton code affilié' },
          { label: 'En attente',       value: format(stats.pendingCommission),         sub: 'Approbation à J+31' },
          { label: 'Solde disponible', value: `$${stats.balanceUsd.toFixed(2)}`,       sub: 'Prêt à être versé' },
          { label: 'Total payé',       value: format(stats.paidCommission),            sub: 'Reçu via Wise' },
          { label: 'Total gagné',      value: format(stats.totalEarned),               sub: 'Depuis le début' },
          {
            label: 'Paiement Wise',
            value: affiliate.wiseConfigured ? '✓ Configuré' : '— Non configuré',
            sub:   affiliate.wiseConfigured ? 'Versements le 1er du mois' : 'Ajoute tes coordonnées',
          },
        ].map((s, i) => (
          <div key={i} className="aff-stat-card glass-card">
            <div className="aff-stat-val" style={i === 5 && !affiliate.wiseConfigured ? { color: '#f87171', fontSize: 18 } : {}}>
              {s.value}
            </div>
            <div className="aff-stat-label">{s.label}</div>
            <div className="aff-stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="aff-two-col">
        {/* Carte code + lien */}
        <div className="aff-link-card glass-card">
          <span className="cat-num">TON CODE AFFILIÉ</span>

          {/* Code coupon grand format */}
          <div className="aff-code-display">
            <span className="aff-code-text">{affiliate.affiliateCode}</span>
            <button className="aff-code-copy" onClick={copyCode} title="Copier le code">
              {codeCopied ? '✓' : '⧉'}
            </button>
          </div>

          {/* QR code */}
          {qrUrl && (
            <div className="aff-qr">
              <Image src={qrUrl} alt="QR code" width={160} height={160} unoptimized />
            </div>
          )}

          {/* Lien WooCommerce */}
          <div>
            <div className="cat-num" style={{ marginBottom: 8 }}>LIEN DIRECT (coupon pré-appliqué)</div>
            <div className="aff-link-url">{referralUrl}</div>
          </div>

          <div className="aff-link-actions">
            <button className="btn-gold" style={{ fontSize: 12, padding: '10px 20px' }} onClick={copyLink}>
              {copied ? 'Copié ✓' : 'Copier le lien'}
            </button>
            {!affiliate.wiseConfigured && (
              <a
                href={onboardUrl}
                target="_blank"
                rel="noreferrer"
                className="aff-edit-btn"
                style={{ textDecoration: 'none', display: 'inline-block' }}
              >
                🏦 Ajouter ma banque
              </a>
            )}
          </div>

          <div className="aff-link-note">
            Le code est à partager directement à ta communauté. Le lien l'applique automatiquement au checkout sur realbizcourses.com.
          </div>
        </div>

        {/* Comment ça marche */}
        <div className="aff-commission-card glass-card">
          <span className="cat-num" style={{ display: 'block', marginBottom: 16 }}>COMMENT ÇA MARCHE</span>
          {[
            {
              step: '01',
              title: 'Partage ton code',
              desc:  `Donne ton code ${affiliate.affiliateCode} à ton audience. Ils l'appliquent au checkout sur realbizcourses.com.`,
            },
            {
              step: '02',
              title: 'Commission enregistrée',
              desc:  `Dès qu'une vente est validée avec ton code, tu gagnes ${ratePercent}% du montant automatiquement.`,
            },
            {
              step: '03',
              title: 'Approbation à J+31',
              desc:  'La commission est approuvée 31 jours après l\'achat (après la fenêtre de remboursement client de 30 jours).',
            },
            {
              step: '04',
              title: 'Paiement Wise le 1er',
              desc:  'Chaque 1er du mois, si ton solde est ≥ $50, le virement Wise est déclenché automatiquement.',
            },
          ].map((s, i) => (
            <div key={i} className="aff-step">
              <span className="aff-step-num">{s.step}</span>
              <div>
                <div className="aff-step-title">{s.title}</div>
                <div className="aff-step-desc">{s.desc}</div>
              </div>
            </div>
          ))}
          <div className="aff-rate">
            <span className="aff-rate-num">{ratePercent}%</span>
            <span className="aff-rate-label">commission par vente</span>
          </div>
        </div>
      </div>

      {/* Historique commissions */}
      <div className="aff-section" style={{ marginTop: 40 }}>
        <div className="db-section-head" style={{ marginBottom: 16 }}>
          <h2>Historique des commissions</h2>
          <span className="cat-num" style={{ fontSize: 10 }}>TEMPS RÉEL</span>
        </div>

        {recentCommissions.length > 0 ? (
          <div className="aff-table glass-card">
            <div className="aff-table-head">
              <span>Order</span>
              <span>Commission</span>
              <span>Statut</span>
              <span>Approuvée le</span>
              <span>Date vente</span>
            </div>
            {recentCommissions.map((c, i) => (
              <div key={i} className="aff-table-row">
                <span className="aff-ref">{c.ref}</span>
                <span className="aff-amount">${c.commissionUsd.toFixed(2)}</span>
                <span className="aff-status" style={{ color: STATUS_COLORS[c.status] ?? 'var(--muted)' }}>
                  {STATUS_LABELS[c.status] ?? c.status}
                </span>
                <span className="aff-date">{shortDate(c.holdUntil)}</span>
                <span className="aff-date">{shortDate(c.createdAt)}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card" style={{ padding: '32px', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
            Aucune commission pour l'instant — partage ton code pour commencer.
          </div>
        )}
      </div>

      <style>{baseStyles}</style>
    </>
  )
}

const baseStyles = `
  .aff-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 32px; flex-wrap: wrap; }

  .aff-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 40px; }
  .aff-stat-card { padding: 24px; }
  .aff-stat-val { font-family: var(--H); font-size: clamp(20px, 2.2vw, 32px); font-weight: 900; letter-spacing: -.04em; color: var(--gold2); margin-bottom: 4px; }
  .aff-stat-label { font-family: var(--H); font-size: 13px; font-weight: 700; color: var(--fg); margin-bottom: 4px; }
  .aff-stat-sub { font-size: 11px; color: var(--muted); }

  .aff-two-col { display: grid; grid-template-columns: 300px 1fr; gap: 24px; align-items: start; }

  .aff-link-card { padding: 24px; display: flex; flex-direction: column; gap: 16px; }
  .aff-code-display { display: flex; align-items: center; gap: 10px; background: rgba(196,150,58,.08); border: 1px solid rgba(196,150,58,.25); border-radius: 8px; padding: 12px 16px; }
  .aff-code-text { font-family: var(--MONO); font-size: 18px; font-weight: 700; letter-spacing: .12em; color: var(--gold2); flex: 1; }
  .aff-code-copy { background: none; border: 1px solid rgba(196,150,58,.25); border-radius: 5px; color: var(--gold2); cursor: pointer; padding: 4px 10px; font-size: 14px; transition: background .15s; flex-shrink: 0; }
  .aff-code-copy:hover { background: rgba(196,150,58,.1); }
  .aff-qr { display: flex; justify-content: center; padding: 4px 0; }
  .aff-qr img { border-radius: 8px; border: 1px solid var(--border); }
  .aff-link-url { font-family: var(--MONO); font-size: 10px; color: var(--muted); word-break: break-all; background: rgba(255,255,255,.03); border: 1px solid var(--border); border-radius: 6px; padding: 10px 14px; }
  .aff-link-actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
  .aff-edit-btn { background: none; border: 1px solid var(--border); border-radius: 6px; padding: 10px 16px; font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--muted); cursor: pointer; transition: color .2s, border-color .2s; }
  .aff-edit-btn:hover { color: var(--fg); border-color: var(--border2); }
  .aff-link-note { font-size: 10px; color: var(--muted); line-height: 1.6; }

  .aff-commission-card { padding: 28px; display: flex; flex-direction: column; gap: 0; }
  .aff-step { display: grid; grid-template-columns: 32px 1fr; gap: 16px; padding: 16px 0; border-bottom: 1px solid var(--border); }
  .aff-step:last-of-type { border-bottom: none; }
  .aff-step-num { font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--gold2); padding-top: 2px; }
  .aff-step-title { font-family: var(--H); font-size: 13px; font-weight: 700; color: var(--fg); margin-bottom: 4px; }
  .aff-step-desc { font-size: 11px; color: var(--muted); line-height: 1.5; }
  .aff-rate { display: flex; align-items: baseline; gap: 10px; margin-top: 20px; padding-top: 20px; border-top: 1px solid var(--border); }
  .aff-rate-num { font-family: var(--H); font-size: 48px; font-weight: 900; letter-spacing: -.05em; color: var(--gold2); line-height: 1; }
  .aff-rate-label { font-family: var(--H); font-size: 14px; font-weight: 700; color: var(--fg); }

  .aff-table { overflow: hidden; }
  .aff-table-head { display: grid; grid-template-columns: 1fr 100px 160px 100px 90px; gap: 12px; padding: 12px 20px; border-bottom: 1px solid var(--border); font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; }
  .aff-table-row { display: grid; grid-template-columns: 1fr 100px 160px 100px 90px; gap: 12px; padding: 14px 20px; border-bottom: 1px solid var(--border); align-items: center; transition: background .15s; }
  .aff-table-row:last-child { border-bottom: none; }
  .aff-table-row:hover { background: var(--glass); }
  .aff-ref { font-family: var(--MONO); font-size: 11px; color: var(--fg); }
  .aff-amount { font-family: var(--H); font-size: 14px; font-weight: 700; color: var(--fg); }
  .aff-status { font-family: var(--MONO); font-size: 9px; letter-spacing: .06em; text-transform: uppercase; }
  .aff-date { font-family: var(--MONO); font-size: 10px; color: var(--muted); }

  @media (max-width: 1100px) {
    .aff-stats { grid-template-columns: repeat(2, 1fr); }
    .aff-two-col { grid-template-columns: 1fr; }
  }
  @media (max-width: 640px) {
    .aff-stats { grid-template-columns: 1fr 1fr; }
    .aff-table-head, .aff-table-row { grid-template-columns: 1fr 90px 120px; }
    .aff-table-head span:nth-child(4),
    .aff-table-row .aff-date:first-of-type,
    .aff-table-head span:last-child,
    .aff-table-row .aff-date:last-child { display: none; }
  }
`

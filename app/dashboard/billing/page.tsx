import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Billing — Marcus Vance' }
export const dynamic = 'force-dynamic'

const PLAN_INFO: Record<string, { label: string; price: string; color: string; perks: string[] }> = {
  free: {
    label: 'Free',
    price: '$0 / month',
    color: 'var(--muted)',
    perks: ['Access to free lessons', 'Podcast player', 'Marcus AI (limited)'],
  },
  monthly: {
    label: 'Monthly',
    price: '$29 / month',
    color: 'var(--gold2)',
    perks: ['Full course access', 'All podcasts', 'Marcus AI unlimited', 'Downloadable resources', 'Community access'],
  },
  lifetime: {
    label: 'Lifetime',
    price: 'One-time payment',
    color: '#e8b84b',
    perks: ['Everything in Monthly', 'Lifetime access', 'All future courses', 'Priority support', 'Early access to new content'],
  },
}

export default async function BillingPage() {
  let plan = 'free'
  let email = ''

  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      email = user.email ?? ''
      const { data: p } = await supabase.from('profiles').select('plan').eq('id', user.id).single()
      plan = p?.plan ?? 'free'
    }
  } catch {}

  const info = PLAN_INFO[plan] || PLAN_INFO.free
  const isPaid = plan !== 'free'

  return (
    <div className="db-page">
      <div className="db-page-header">
        <div>
          <h1 className="db-page-title">Billing</h1>
          <p className="db-page-sub">Your plan and payment information</p>
        </div>
      </div>

      <div className="bill-grid">
        <section className="glass-card bill-card">
          <div className="bill-plan-header">
            <span className="bill-plan-badge" style={{ color: info.color }}>{info.label}</span>
            <span className="bill-plan-price">{info.price}</span>
          </div>
          <ul className="bill-perks">
            {info.perks.map(p => (
              <li key={p} className="bill-perk"><span className="bill-check">✓</span>{p}</li>
            ))}
          </ul>
          {!isPaid && (
            <Link href="/l/b" className="bill-upgrade-btn">
              Upgrade to Pro →
            </Link>
          )}
        </section>

        <section className="glass-card bill-card">
          <h2 className="bill-section-title">Account</h2>
          <div className="bill-row">
            <span className="bill-row-label">Email</span>
            <span className="bill-row-val">{email || '—'}</span>
          </div>
          <div className="bill-row">
            <span className="bill-row-label">Plan</span>
            <span className="bill-row-val" style={{ color: info.color }}>{info.label}</span>
          </div>
          {isPaid && (
            <p className="bill-support-note">
              To manage your subscription or request a refund, contact{' '}
              <a href="mailto:support@marcusvance.com" className="bill-link">support@marcusvance.com</a>
            </p>
          )}
        </section>
      </div>

      <style>{`
        .db-page { padding: 40px 48px; max-width: 900px; }
        .db-page-header { margin-bottom: 36px; }
        .db-page-title {
          font-family: var(--H); font-size: clamp(24px, 3vw, 36px);
          font-weight: 900; letter-spacing: -.04em; margin-bottom: 4px;
        }
        .db-page-sub { font-size: 13px; color: var(--muted); }
        .bill-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .bill-card { padding: 28px; display: flex; flex-direction: column; gap: 20px; }
        .bill-plan-header { display: flex; justify-content: space-between; align-items: baseline; }
        .bill-plan-badge { font-family: var(--H); font-size: 20px; font-weight: 900; letter-spacing: -.04em; }
        .bill-plan-price { font-family: var(--MONO); font-size: 10px; color: var(--muted); letter-spacing: .08em; }
        .bill-perks { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
        .bill-perk { display: flex; gap: 10px; font-size: 13px; color: var(--fg); }
        .bill-check { color: var(--gold2); font-size: 10px; margin-top: 2px; flex-shrink: 0; }
        .bill-upgrade-btn {
          display: inline-block; margin-top: 4px;
          background: var(--gold2); color: #000;
          padding: 11px 20px; border-radius: 8px;
          font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; font-weight: 700;
          text-decoration: none; transition: opacity .2s; text-align: center;
        }
        .bill-upgrade-btn:hover { opacity: .85; }
        .bill-section-title {
          font-family: var(--H); font-size: 16px; font-weight: 800; letter-spacing: -.02em; margin: 0;
        }
        .bill-row { display: flex; justify-content: space-between; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--border); }
        .bill-row:last-of-type { border-bottom: none; }
        .bill-row-label { font-family: var(--MONO); font-size: 10px; letter-spacing: .08em; color: var(--muted); text-transform: uppercase; }
        .bill-row-val { font-size: 13px; color: var(--fg); text-align: right; }
        .bill-support-note { font-size: 12px; color: var(--muted); line-height: 1.6; margin: 0; }
        .bill-link { color: var(--gold2); text-decoration: none; }
        .bill-link:hover { text-decoration: underline; }
        @media (max-width: 900px) { .db-page { padding: 24px 20px; } .bill-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  )
}

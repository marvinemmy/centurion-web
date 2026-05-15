import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import RefundButton from '@/components/dashboard/RefundButton'

export const metadata: Metadata = { title: 'Billing — Marcus Vance' }

const PLAN_LABELS: Record<string, string> = {
  monthly:  'Monthly Access',
  lifetime: 'Lifetime Access',
}

const WINDOW_DAYS  = 30
const COURSE_LIMIT = 5

export default async function BillingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [profileRes, paymentsRes, lifetimePayRes] = await Promise.all([
    supabase.from('profiles').select('plan, stripe_customer_id').eq('id', user!.id).single(),
    supabase.from('payments').select('*').eq('user_id', user!.id).order('created_at', { ascending: false }),
    supabase.from('payments').select('id, created_at').eq('user_id', user!.id).eq('plan', 'lifetime').eq('status', 'completed').order('created_at', { ascending: false }).limit(1).single(),
  ])

  const plan     = profileRes.data?.plan || 'free'
  const payments = paymentsRes.data || []

  // Refund eligibility — only for lifetime plan holders
  let refundProps: { daysRemaining: number; coursesConsumed: number; purchasedAt: string } | null = null
  if (plan === 'lifetime' && lifetimePayRes.data) {
    const purchasedAt = new Date(lifetimePayRes.data.created_at)
    const daysSince   = Math.floor((Date.now() - purchasedAt.getTime()) / 86_400_000)
    const daysRemaining = Math.max(0, WINDOW_DAYS - daysSince)

    if (daysRemaining > 0) {
      const windowEnd = new Date(purchasedAt.getTime() + WINDOW_DAYS * 86_400_000).toISOString()
      const { count } = await supabase
        .from('course_progress')
        .select('course_slug', { count: 'exact', head: true })
        .eq('user_id', user!.id)
        .gte('created_at', purchasedAt.toISOString())
        .lte('created_at', windowEnd)

      const coursesConsumed = count ?? 0
      if (coursesConsumed <= COURSE_LIMIT) {
        refundProps = { daysRemaining, coursesConsumed, purchasedAt: purchasedAt.toISOString() }
      }
    }
  }

  return (
    <>
      <div className="db-page-head">
        <div>
          <h1 className="db-page-title">Billing</h1>
          <p className="db-page-sub">Your payment history and current plan.</p>
        </div>
        {plan === 'free' && (
          <Link href="/pricing" className="btn-gold" style={{ fontSize: 13, padding: '11px 24px' }}>
            Upgrade →
          </Link>
        )}
      </div>

      {/* Current plan */}
      <div className="bl-plan glass-card" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div className="bl-plan-left">
            <span className="cat-num" style={{ display: 'block', marginBottom: 6 }}>CURRENT PLAN</span>
            <div className="bl-plan-name">{plan === 'free' ? 'Free' : PLAN_LABELS[plan] || plan}</div>
            {plan === 'lifetime' && <p className="bl-plan-sub">Lifetime access · No renewal required</p>}
            {plan === 'monthly'  && <p className="bl-plan-sub">Monthly subscription · Cancel anytime</p>}
          </div>
          {plan === 'free' ? (
            <Link href="/pricing" className="btn-gold" style={{ fontSize: 13, padding: '12px 28px' }}>
              Upgrade plan →
            </Link>
          ) : (
            <span className="bl-plan-badge">ACTIVE</span>
          )}
        </div>

        {/* Refund button — visible only during 30-day window with ≤5 courses consumed */}
        {refundProps && (
          <RefundButton
            daysRemaining={refundProps.daysRemaining}
            coursesConsumed={refundProps.coursesConsumed}
            purchasedAt={refundProps.purchasedAt}
          />
        )}
      </div>

      {/* Payment history */}
      <div className="bl-section">
        <h2 className="bl-section-title">Payment history</h2>
        {payments.length === 0 ? (
          <div className="bl-empty glass-card">
            <p>No payments yet.</p>
            <Link href="/pricing" className="btn-text" style={{ marginTop: 8, fontSize: 11 }}>
              Browse plans →
            </Link>
          </div>
        ) : (
          <div className="bl-table glass-card">
            <div className="bl-table-head">
              <span>Date</span>
              <span>Plan</span>
              <span>Amount</span>
              <span>Method</span>
              <span>Status</span>
            </div>
            {payments.map((p: {
              id: string
              created_at: string
              plan: string
              amount: number
              currency: string
              payment_method: string
              status: string
            }) => (
              <div key={p.id} className="bl-table-row">
                <span>{new Date(p.created_at).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                <span>{PLAN_LABELS[p.plan] || p.plan}</span>
                <span className="bl-amount">${p.amount.toFixed(2)} {p.currency}</span>
                <span className="bl-method">{p.payment_method === 'crypto' ? '₿ Crypto' : '💳 Card'}</span>
                <span className={`bl-status bl-status--${p.status}`}>{p.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .db-page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 40px; flex-wrap: wrap; }
        .db-page-title { font-family: var(--H); font-size: clamp(28px, 4vw, 44px); font-weight: 900; letter-spacing: -.04em; margin: 0 0 6px; }
        .db-page-sub { font-size: 14px; color: var(--muted); margin: 0; }

        .bl-plan {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 28px 32px;
          margin-bottom: 32px;
          gap: 20px;
          flex-wrap: wrap;
        }
        .bl-plan-name {
          font-family: var(--H);
          font-size: 20px;
          font-weight: 800;
          letter-spacing: -.03em;
          color: var(--fg);
          margin-bottom: 4px;
        }
        .bl-plan-sub { font-size: 13px; color: var(--muted); margin: 0; }
        .bl-plan-badge {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .14em;
          color: var(--gold2);
          background: rgba(196,150,58,.08);
          border: 1px solid rgba(196,150,58,.2);
          padding: 6px 16px;
          border-radius: 100px;
        }

        .bl-section { margin-top: 8px; }
        .bl-section-title { font-family: var(--H); font-size: 18px; font-weight: 800; margin: 0 0 16px; }

        .bl-empty {
          padding: 48px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .bl-empty p { font-size: 14px; color: var(--muted); margin: 0; }

        .bl-table { overflow: hidden; }
        .bl-table-head {
          display: grid;
          grid-template-columns: 1.2fr 2fr 1fr 1fr 1fr;
          gap: 16px;
          padding: 14px 24px;
          border-bottom: 1px solid var(--border);
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .12em;
          color: var(--muted);
          text-transform: uppercase;
        }
        .bl-table-row {
          display: grid;
          grid-template-columns: 1.2fr 2fr 1fr 1fr 1fr;
          gap: 16px;
          padding: 16px 24px;
          border-bottom: 1px solid var(--border);
          font-size: 13px;
          color: var(--fg2);
          transition: background .15s;
        }
        .bl-table-row:last-child { border-bottom: none; }
        .bl-table-row:hover { background: var(--glass); }
        .bl-amount { font-family: var(--H); font-weight: 700; color: var(--fg); }
        .bl-method { font-size: 12px; color: var(--muted); }
        .bl-status {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          text-transform: uppercase;
          padding: 3px 10px;
          border-radius: 100px;
          display: inline-flex;
          align-items: center;
          width: fit-content;
        }
        .bl-status--completed { color: #4ade80; background: rgba(74,222,128,.08); border: 1px solid rgba(74,222,128,.2); }
        .bl-status--refunded  { color: #f87171; background: rgba(248,113,113,.08); border: 1px solid rgba(248,113,113,.2); }
        .bl-status--pending   { color: var(--gold2); background: rgba(196,150,58,.08); border: 1px solid rgba(196,150,58,.2); }

        @media (max-width: 768px) {
          .bl-table-head, .bl-table-row { grid-template-columns: 1fr 1.5fr 1fr; }
          .bl-table-head span:nth-child(4),
          .bl-table-head span:nth-child(5),
          .bl-table-row span:nth-child(4),
          .bl-table-row span:nth-child(5) { display: none; }
          .bl-plan { padding: 20px; }
        }
      `}</style>
    </>
  )
}

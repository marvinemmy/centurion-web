import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import RefundButton from '@/components/dashboard/RefundButton'
import { getStripe } from '@/lib/stripe'

export const metadata: Metadata = { title: 'Billing — Marcus Vance' }

const PLAN_LABELS: Record<string, string> = {
  monthly:  'Monthly Access',
  lifetime: 'Lifetime Access',
}

const WINDOW_DAYS  = 30
const COURSE_LIMIT = 5

interface StripeInvoiceDoc {
  id: string
  number: string | null
  created: number
  amount: number
  currency: string
  status: string
  pdfUrl: string | null
  viewUrl: string | null
}

export default async function BillingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [profileRes, paymentsRes, lifetimePayRes] = await Promise.all([
    supabase.from('profiles').select('plan, stripe_customer_id').eq('id', user!.id).single(),
    supabase.from('payments').select('*').eq('user_id', user!.id).order('created_at', { ascending: false }),
    supabase.from('payments').select('id, created_at').eq('user_id', user!.id).eq('plan', 'lifetime').eq('status', 'completed').order('created_at', { ascending: false }).limit(1).single(),
  ])

  const plan             = profileRes.data?.plan || 'free'
  const payments         = paymentsRes.data || []
  const stripeCustomerId = profileRes.data?.stripe_customer_id

  // ── Stripe data: invoices (monthly) + charges (receipt links for all payments) ─
  const stripeInvoices: StripeInvoiceDoc[]       = []
  const receiptByPaymentIntent = new Map<string, string>()   // piId → receipt_url

  if (stripeCustomerId) {
    try {
      const stripe = getStripe()
      const [invoicesRes, chargesRes] = await Promise.all([
        stripe.invoices.list({ customer: stripeCustomerId, limit: 100 }),
        stripe.charges.list({ customer: stripeCustomerId, limit: 100 }),
      ])

      // Formal invoices — for monthly subscription billing cycles (have PDF download)
      for (const inv of invoicesRes.data) {
        stripeInvoices.push({
          id:       inv.id,
          number:   inv.number ?? null,
          created:  inv.created,
          amount:   inv.amount_paid,
          currency: inv.currency,
          status:   inv.status ?? 'unknown',
          pdfUrl:   inv.invoice_pdf    ?? null,
          viewUrl:  inv.hosted_invoice_url ?? null,
        })
      }
      stripeInvoices.sort((a, b) => b.created - a.created)

      // Charges — extract receipt URLs for matching against DB payment rows
      for (const charge of chargesRes.data) {
        if (!charge.receipt_url) continue
        const rawPi = charge.payment_intent
        const piId  = typeof rawPi === 'string' ? rawPi
                    : rawPi && typeof rawPi === 'object' ? rawPi.id
                    : null
        if (piId) receiptByPaymentIntent.set(piId, charge.receipt_url)
      }
    } catch {
      // Stripe unavailable — continue without invoice data
    }
  }

  // ── Refund eligibility ─────────────────────────────────────────────────────────
  let refundProps: { daysRemaining: number; coursesConsumed: number; purchasedAt: string } | null = null
  if (plan === 'lifetime' && lifetimePayRes.data) {
    const purchasedAt   = new Date(lifetimePayRes.data.created_at)
    const daysSince     = Math.floor((Date.now() - purchasedAt.getTime()) / 86_400_000)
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
          <p className="db-page-sub">Payment history, invoices, and your current plan.</p>
        </div>
        {plan === 'free' && (
          <Link href="/pricing" className="btn-gold" style={{ fontSize: 13, padding: '11px 24px' }}>
            Upgrade →
          </Link>
        )}
      </div>

      {/* ── Current plan ── */}
      <div className="bl-plan glass-card" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div className="bl-plan-left">
            <span className="cat-num" style={{ display: 'block', marginBottom: 6 }}>CURRENT PLAN</span>
            <div className="bl-plan-name">{plan === 'free' ? 'Free' : PLAN_LABELS[plan] || plan}</div>
            {plan === 'lifetime' && <p className="bl-plan-sub">Lifetime access · No renewal required</p>}
            {plan === 'monthly'  && <p className="bl-plan-sub">Monthly subscription · Cancel anytime</p>}
            {plan === 'free'     && <p className="bl-plan-sub">Limited access · Upgrade to unlock all courses</p>}
          </div>
          {plan === 'free' ? (
            <Link href="/pricing" className="btn-gold" style={{ fontSize: 13, padding: '12px 28px' }}>
              Upgrade plan →
            </Link>
          ) : (
            <span className="bl-plan-badge">ACTIVE</span>
          )}
        </div>

        {refundProps && (
          <RefundButton
            daysRemaining={refundProps.daysRemaining}
            coursesConsumed={refundProps.coursesConsumed}
            purchasedAt={refundProps.purchasedAt}
          />
        )}
      </div>

      {/* ── Payment history ── */}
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
            <div className="bl-pay-head">
              <span>Date</span>
              <span>Plan</span>
              <span>Amount</span>
              <span className="bl-hide-sm">Method</span>
              <span>Status</span>
              <span>Receipt</span>
            </div>
            {payments.map((p: {
              id: string
              created_at: string
              plan: string
              amount: number
              currency: string
              payment_method: string
              status: string
              stripe_payment_intent_id?: string | null
            }) => {
              const receiptUrl = p.stripe_payment_intent_id
                ? receiptByPaymentIntent.get(p.stripe_payment_intent_id) ?? null
                : null
              return (
                <div key={p.id} className="bl-pay-row">
                  <span>{new Date(p.created_at).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                  <span>{PLAN_LABELS[p.plan] || p.plan}</span>
                  <span className="bl-amount">
                    ${p.amount.toFixed(2)}{' '}
                    <span className="bl-currency">{p.currency.toUpperCase()}</span>
                  </span>
                  <span className="bl-method bl-hide-sm">{p.payment_method === 'crypto' ? '₿ Crypto' : '💳 Card'}</span>
                  <span className={`bl-status bl-status--${p.status}`}>{p.status}</span>
                  <span>
                    {receiptUrl ? (
                      <a href={receiptUrl} target="_blank" rel="noopener noreferrer" className="bl-doc-btn">
                        View ↗
                      </a>
                    ) : (
                      <span className="bl-doc-none">—</span>
                    )}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── Invoices — formal Stripe billing documents (subscription billing cycles) ── */}
      {stripeInvoices.length > 0 && (
        <div className="bl-section" style={{ marginTop: 40 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 className="bl-section-title" style={{ margin: 0 }}>Invoices</h2>
            <span className="bl-badge-count">{stripeInvoices.length} invoice{stripeInvoices.length !== 1 ? 's' : ''}</span>
          </div>
          <div className="bl-table glass-card">
            <div className="bl-inv-head">
              <span>Date</span>
              <span className="bl-hide-sm">Invoice #</span>
              <span>Amount</span>
              <span>Status</span>
              <span>Download</span>
            </div>
            {stripeInvoices.map((inv) => (
              <div key={inv.id} className="bl-inv-row">
                <span>{new Date(inv.created * 1000).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                <span className="bl-inv-num bl-hide-sm">{inv.number ?? '—'}</span>
                <span className="bl-amount">
                  ${(inv.amount / 100).toFixed(2)}{' '}
                  <span className="bl-currency">{inv.currency.toUpperCase()}</span>
                </span>
                <span className={`bl-status bl-status--${inv.status === 'paid' ? 'completed' : inv.status === 'void' ? 'refunded' : 'pending'}`}>
                  {inv.status}
                </span>
                <span className="bl-doc-actions">
                  {inv.pdfUrl && (
                    <a href={inv.pdfUrl} target="_blank" rel="noopener noreferrer" className="bl-doc-btn" title="Download PDF invoice">
                      PDF ↓
                    </a>
                  )}
                  {inv.viewUrl && (
                    <a href={inv.viewUrl} target="_blank" rel="noopener noreferrer" className={`bl-doc-btn ${inv.pdfUrl ? 'bl-doc-btn--secondary' : ''}`} title="View hosted invoice">
                      View ↗
                    </a>
                  )}
                  {!inv.pdfUrl && !inv.viewUrl && <span className="bl-doc-none">—</span>}
                </span>
              </div>
            ))}
          </div>
          <p className="bl-inv-note">
            Invoices are generated and hosted by Stripe. The PDF includes your full billing details and is suitable for expense reports.
          </p>
        </div>
      )}

      <style>{`
        .db-page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 40px; flex-wrap: wrap; }
        .db-page-title { font-family: var(--H); font-size: clamp(28px, 4vw, 44px); font-weight: 900; letter-spacing: -.04em; margin: 0 0 6px; }
        .db-page-sub   { font-size: 14px; color: var(--muted); margin: 0; }

        .bl-plan {
          display: flex; align-items: center; justify-content: space-between;
          padding: 28px 32px; margin-bottom: 32px; gap: 20px; flex-wrap: wrap;
        }
        .bl-plan-name { font-family: var(--H); font-size: 20px; font-weight: 800; letter-spacing: -.03em; color: var(--fg); margin-bottom: 4px; }
        .bl-plan-sub  { font-size: 13px; color: var(--muted); margin: 0; }
        .bl-plan-badge {
          font-family: var(--MONO); font-size: 9px; letter-spacing: .14em;
          color: var(--gold2); background: rgba(196,150,58,.08);
          border: 1px solid rgba(196,150,58,.2); padding: 6px 16px; border-radius: 100px;
        }

        .bl-section       { margin-top: 8px; }
        .bl-section-title { font-family: var(--H); font-size: 18px; font-weight: 800; margin: 0 0 16px; }

        .bl-empty { padding: 48px; text-align: center; display: flex; flex-direction: column; align-items: center; }
        .bl-empty p { font-size: 14px; color: var(--muted); margin: 0; }

        .bl-badge-count { font-family: var(--MONO); font-size: 10px; letter-spacing: .08em; color: var(--muted); }

        /* ── Table base ── */
        .bl-table { overflow: hidden; }

        .bl-pay-head, .bl-pay-row {
          display: grid;
          grid-template-columns: 1.2fr 1.8fr 1fr 1fr 1fr 80px;
          gap: 16px;
        }
        .bl-inv-head, .bl-inv-row {
          display: grid;
          grid-template-columns: 1.3fr 1.8fr 1fr 1fr 140px;
          gap: 16px;
        }

        .bl-pay-head, .bl-inv-head {
          padding: 14px 24px; border-bottom: 1px solid var(--border);
          font-family: var(--MONO); font-size: 9px; letter-spacing: .12em;
          color: var(--muted); text-transform: uppercase;
        }
        .bl-pay-row, .bl-inv-row {
          padding: 16px 24px; border-bottom: 1px solid var(--border);
          font-size: 13px; color: var(--fg2); transition: background .15s;
          align-items: center;
        }
        .bl-pay-row:last-child, .bl-inv-row:last-child { border-bottom: none; }
        .bl-pay-row:hover, .bl-inv-row:hover { background: var(--glass); }

        .bl-amount   { font-family: var(--H); font-weight: 700; color: var(--fg); }
        .bl-currency { font-family: var(--MONO); font-size: 10px; font-weight: 400; color: var(--muted); margin-left: 2px; }
        .bl-method   { font-size: 12px; color: var(--muted); }
        .bl-inv-num  { font-family: var(--MONO); font-size: 11px; color: var(--muted); }

        .bl-status {
          font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; text-transform: uppercase;
          padding: 3px 10px; border-radius: 100px;
          display: inline-flex; align-items: center; width: fit-content;
        }
        .bl-status--completed { color: #4ade80; background: rgba(74,222,128,.08);  border: 1px solid rgba(74,222,128,.2); }
        .bl-status--refunded  { color: #f87171; background: rgba(248,113,113,.08); border: 1px solid rgba(248,113,113,.2); }
        .bl-status--pending   { color: var(--gold2); background: rgba(196,150,58,.08); border: 1px solid rgba(196,150,58,.2); }
        .bl-status--paid      { color: #4ade80; background: rgba(74,222,128,.08);  border: 1px solid rgba(74,222,128,.2); }
        .bl-status--void      { color: #f87171; background: rgba(248,113,113,.08); border: 1px solid rgba(248,113,113,.2); }
        .bl-status--open      { color: var(--gold2); background: rgba(196,150,58,.08); border: 1px solid rgba(196,150,58,.2); }
        .bl-status--unknown   { color: var(--muted); background: rgba(255,255,255,.04); border: 1px solid var(--border); }

        /* ── Document buttons ── */
        .bl-doc-actions { display: flex; align-items: center; gap: 8px; flex-wrap: nowrap; }
        .bl-doc-btn {
          font-family: var(--MONO); font-size: 10px; letter-spacing: .08em;
          color: var(--gold2); background: rgba(196,150,58,.08);
          border: 1px solid rgba(196,150,58,.2);
          padding: 4px 12px; border-radius: 100px;
          text-decoration: none; white-space: nowrap;
          transition: background .15s; display: inline-block;
        }
        .bl-doc-btn:hover { background: rgba(196,150,58,.18); }
        .bl-doc-btn--secondary {
          color: var(--fg2); background: rgba(255,255,255,.04); border-color: var(--border);
        }
        .bl-doc-btn--secondary:hover { background: rgba(255,255,255,.09); }
        .bl-doc-none { color: var(--muted); font-size: 13px; }

        .bl-inv-note {
          font-size: 11px; color: var(--muted); margin: 12px 0 0; padding-left: 4px;
        }

        @media (max-width: 768px) {
          .bl-hide-sm { display: none; }
          .bl-pay-head, .bl-pay-row { grid-template-columns: 1.2fr 1.5fr 1fr 1fr 72px; }
          .bl-inv-head, .bl-inv-row { grid-template-columns: 1.3fr 1fr 1fr 110px; }
          .bl-plan { padding: 20px; }
          .bl-pay-head, .bl-inv-head,
          .bl-pay-row, .bl-inv-row { padding: 12px 16px; gap: 10px; }
        }
      `}</style>
    </>
  )
}

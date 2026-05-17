import type { Metadata } from 'next'
import Link from 'next/link'

export const revalidate = 3600
import RevealSection from '@/components/RevealSection'
import PriceDisplay from '@/components/PriceDisplay'
import PricingPageTracker from '@/components/PricingPageTracker'
import PricingCtaButton from '@/components/PricingCtaButton'
import { getSiteStats } from '@/lib/site-stats'
import { getTranslations } from 'next-intl/server'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteStats()
  return {
    title: 'Pricing — Marcus Vance Courses',
    description: `Two plans. Full access to all ${s.courseCount}+ courses. $${s.monthlyPrice}/month or $${s.lifetimePrice} lifetime. 30-day guarantee on lifetime plan.`,
  }
}

export default async function PricingPage() {
  const [stats, t] = await Promise.all([getSiteStats(), getTranslations('pricing')])

  const plans = [
    {
      key: 'monthly',
      name: t('monthlyName'),
      price: stats.monthlyPrice,
      period: t('monthlyPeriod'),
      billingNote: t('monthlyBilling'),
      desc: t('monthlyDesc'),
      features: [
        `Unlimited access to all ${stats.courseCount}+ courses`,
        'Full podcast library access',
        'New courses & episodes added regularly',
        'Instant activation',
        'Cancel anytime, no commitment',
        'Community access',
      ],
      cta: t('monthlyCta'),
      href: '/checkout/monthly',
      highlighted: false,
      badge: null as string | null,
      guarantee: false,
    },
    {
      key: 'lifetime',
      name: t('lifetimeName'),
      price: stats.lifetimePrice,
      period: t('lifetimePeriod'),
      billingNote: t('lifetimeBilling'),
      desc: t('lifetimeDesc'),
      features: [
        `Unlimited access to all ${stats.courseCount}+ courses`,
        'Full podcast library — all episodes',
        'All future courses & episodes included',
        'Lifetime updates',
        'Priority support + Elite community',
        '30-day money-back guarantee',
      ],
      cta: t('lifetimeCta'),
      href: '/checkout/lifetime',
      highlighted: true,
      badge: t('lifetimeBadge') as string | null,
      guarantee: true,
    },
  ]

  // Break-even month: lifetime / monthly, rounded up
  const breakevenMonths = Math.ceil(stats.lifetimePrice / stats.monthlyPrice)
  const monthlyCostAtBreakeven = stats.monthlyPrice * breakevenMonths
  const trackerPlans = plans.map(p => ({ key: p.key, name: p.name, price: p.price }))

  return (
    <>
      <PricingPageTracker plans={trackerPlans} />
      <section className="page-hero pricing-hero">
        <div className="container">
          <RevealSection>
            <span className="eyebrow">{t('heroLabel')}</span>
            <h1>
              {t('heroTitle')}<br />
              <em className="grad-text">{t('heroTitleEm')}</em>
            </h1>
            <p>{t('heroSub')}</p>
          </RevealSection>
        </div>
      </section>

      <section className="pricing-section">
        <div className="container">

          {/* Value comparison banner */}
          <RevealSection>
            <div className="pricing-value-bar">
              <span className="cat-num">{t('valueBar')}</span>
              <div className="pvb-calc">
                <span>{t('monthlyName')} × {breakevenMonths} months = <strong><PriceDisplay amount={monthlyCostAtBreakeven} /></strong></span>
                <span className="pvb-vs">→</span>
                <span>{t('lifetimeName')} = <strong style={{ color: 'var(--gold2)' }}><PriceDisplay amount={stats.lifetimePrice} /></strong></span>
                <span className="pvb-note">{t('valueNote', { n: breakevenMonths })}</span>
              </div>
            </div>
          </RevealSection>

          <div className="pricing-grid">
            {plans.map((plan, i) => (
              <RevealSection key={plan.key} className={`reveal-delay-${i + 1}`}>
                <div id={plan.key} className={`pricing-card glass-card${plan.highlighted ? ' highlighted' : ''}`}>
                  {plan.badge && <div className="plan-badge">{plan.badge}</div>}

                  <div className="plan-header">
                    <div className="plan-name-row">
                      <h3 className="plan-name">{plan.name}</h3>
                      {plan.key === 'monthly' && (
                        <span className="plan-tag cat-num">SUBSCRIPTION</span>
                      )}
                      {plan.key === 'lifetime' && (
                        <span className="plan-tag cat-num" style={{ color: 'var(--gold2)', borderColor: 'rgba(196,150,58,.3)' }}>ONE-TIME</span>
                      )}
                    </div>

                    <div className="plan-price">
                      <span className="price-currency">$</span>
                      <span className="price-amount"><PriceDisplay amount={plan.price} /></span>
                    </div>
                    <div className="plan-period">{plan.period}</div>
                    <div className="plan-billing-note cat-num">{plan.billingNote}</div>
                    <p className="plan-desc">{plan.desc}</p>
                  </div>

                  <ul className="plan-features">
                    {plan.features.map((f, j) => (
                      <li key={j} className={f.includes('guarantee') ? 'feature-guarantee' : ''}>
                        <span className="feature-check">{f.includes('guarantee') ? '⊕' : '✓'}</span>
                        {f}
                      </li>
                    ))}
                  </ul>

                  <PricingCtaButton
                    href={plan.href}
                    planKey={plan.key}
                    planName={plan.name}
                    price={plan.price}
                    className={plan.highlighted ? 'btn-gold' : 'btn-outline'}
                    style={{ width: '100%', justifyContent: 'center', marginTop: 'auto', fontSize: '15px', padding: '16px' }}
                  >
                    {plan.cta} →
                  </PricingCtaButton>

                  {plan.guarantee && (
                    <p className="plan-guarantee-note cat-num">
                      {t('guaranteePlanNote')}
                    </p>
                  )}
                  {!plan.guarantee && (
                    <p className="plan-no-guarantee cat-num">
                      {t('noGuaranteePlanNote')}
                    </p>
                  )}
                </div>
              </RevealSection>
            ))}
          </div>

          {/* Guarantee block — lifetime only */}
          <RevealSection>
            <div className="pricing-guarantee glass-card">
              <div className="pg-shield">
                <svg width="28" height="32" viewBox="0 0 28 32" fill="none">
                  <path d="M14 2L2 7v9c0 7.7 5.1 14.9 12 17 6.9-2.1 12-9.3 12-17V7L14 2z" stroke="var(--gold2)" strokeWidth="1.5" fill="rgba(196,150,58,0.08)"/>
                  <path d="M9 16l3.5 3.5L19 12" stroke="var(--gold2)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div>
                <h3>{t('guaranteeTitle')}</h3>
                <p>
                  {t('guaranteeBody')}
                  <br /><br />
                  <strong>Note:</strong> {t('guaranteeNote')}
                  {' '}See our <Link href="/refund" style={{ color: 'var(--gold2)', textDecoration: 'underline' }}>Refund Policy</Link> and <Link href="/terms" style={{ color: 'var(--gold2)', textDecoration: 'underline' }}>Terms of Service</Link> for full details.
                </p>
              </div>
            </div>
          </RevealSection>

          {/* FAQ strip */}
          <RevealSection>
            <div className="pricing-faq">
              {([1, 2, 3, 4] as const).map(n => (
                <div key={n} className="pf-item">
                  <span className="pf-q">{t(`faqQ${n}`)}</span>
                  <span className="pf-a">{t(`faqA${n}`)}</span>
                </div>
              ))}
            </div>
          </RevealSection>

          <RevealSection>
            <div style={{ textAlign: 'center', marginTop: 48 }}>
              <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 16 }}>{t('stillQuestions')}</p>
              <Link href="/contact" className="btn-text">{t('contactCta')}</Link>
            </div>
          </RevealSection>

        </div>
      </section>

      <style>{`
        .pricing-hero h1 { font-size:clamp(48px,8vw,100px);font-weight:900;letter-spacing:-0.05em;line-height:0.92;margin:20px 0 20px; }
        .pricing-hero p { max-width:460px; }
        .pricing-section { padding:40px 0 120px; }

        /* Value bar */
        .pricing-value-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
          padding: 18px 28px;
          border: 1px solid var(--border);
          border-radius: 12px;
          background: var(--glass);
          margin-bottom: 40px;
        }
        .pvb-calc {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
          font-size: 13px;
          color: var(--muted);
        }
        .pvb-calc strong { color: var(--fg); }
        .pvb-vs { color: var(--gold); font-weight: 700; }
        .pvb-note {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--gold2);
          background: rgba(196,150,58,.08);
          border: 1px solid rgba(196,150,58,.2);
          padding: 4px 12px;
          border-radius: 100px;
        }

        /* Grid */
        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
          margin-bottom: 48px;
          align-items: start;
          max-width: 860px;
          margin-left: auto;
          margin-right: auto;
        }
        .pricing-card {
          padding: 40px;
          display: flex;
          flex-direction: column;
          gap: 0;
          position: relative;
          min-height: 560px;
        }
        .pricing-card.highlighted {
          border-color: rgba(196,150,58,0.4);
          background: linear-gradient(160deg, rgba(196,150,58,0.07) 0%, var(--glass) 60%);
        }
        .plan-badge {
          position: absolute;
          top: -14px;
          left: 50%;
          transform: translateX(-50%);
          background: linear-gradient(135deg, var(--gold), var(--gold2));
          color: #000;
          font-family: var(--H);
          font-weight: 800;
          font-size: 10px;
          padding: 5px 18px;
          border-radius: 100px;
          white-space: nowrap;
          letter-spacing: .06em;
        }
        .plan-header { margin-bottom: 28px; }
        .plan-name-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
        }
        .plan-name {
          font-family: var(--H);
          font-size: 18px;
          font-weight: 900;
          letter-spacing: -0.02em;
          color: var(--fg);
        }
        .plan-tag {
          font-size: 8px;
          letter-spacing: .12em;
          padding: 3px 10px;
          border: 1px solid var(--border);
          border-radius: 100px;
          color: var(--muted);
        }
        .plan-price {
          display: flex;
          align-items: flex-start;
          gap: 2px;
          line-height: 1;
          margin-bottom: 4px;
        }
        .price-currency {
          font-family: var(--H);
          font-size: 22px;
          font-weight: 900;
          color: var(--muted);
          margin-top: 8px;
        }
        .price-amount {
          font-family: var(--H);
          font-size: clamp(52px, 7vw, 72px);
          font-weight: 900;
          letter-spacing: -0.05em;
          color: var(--fg);
        }
        .plan-period { font-size: 13px; color: var(--muted); margin-bottom: 4px; }
        .plan-billing-note {
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--gold2);
          margin-bottom: 16px;
          opacity: .8;
        }
        .plan-desc { font-size: 14px; color: var(--muted); line-height: 1.65; }
        .plan-features {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 11px;
          margin-bottom: 32px;
          flex: 1;
          padding-top: 24px;
          border-top: 1px solid var(--border);
        }
        .plan-features li {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          font-size: 14px;
          color: var(--fg2);
          line-height: 1.4;
        }
        .feature-check { color: var(--gold2); font-weight: 700; font-size: 12px; flex-shrink: 0; margin-top: 1px; }
        .feature-guarantee { color: var(--gold2) !important; }
        .plan-guarantee-note {
          text-align: center;
          font-size: 9px;
          letter-spacing: .08em;
          color: var(--gold2);
          opacity: .7;
          margin-top: 12px;
        }
        .plan-no-guarantee {
          text-align: center;
          font-size: 9px;
          letter-spacing: .08em;
          color: var(--dim);
          margin-top: 12px;
        }

        /* Guarantee block */
        .pricing-guarantee {
          display: flex;
          align-items: flex-start;
          gap: 24px;
          padding: 36px;
          margin-bottom: 0;
          border-left: 3px solid var(--gold);
        }
        .pg-shield { flex-shrink: 0; margin-top: 2px; }
        .pricing-guarantee h3 { font-family: var(--H); font-size: 17px; font-weight: 800; margin-bottom: 10px; }
        .pricing-guarantee p { font-size: 14px; color: var(--muted); line-height: 1.75; }
        .pricing-guarantee strong { color: var(--fg); font-weight: 600; }

        /* FAQ strip */
        .pricing-faq {
          margin-top: 48px;
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
        }
        .pf-item {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
          padding: 22px 28px;
          border-bottom: 1px solid var(--border);
          align-items: start;
        }
        .pf-item:last-child { border-bottom: none; }
        .pf-q { font-family: var(--H); font-size: 14px; font-weight: 700; letter-spacing: -0.01em; }
        .pf-a { font-size: 13px; color: var(--muted); line-height: 1.65; }

        @media(max-width:860px) {
          .pricing-grid { grid-template-columns: 1fr; max-width: 480px; }
          .pricing-card { min-height: auto; }
          .pricing-value-bar { flex-direction: column; align-items: flex-start; gap: 12px; }
          .pvb-calc { flex-wrap: wrap; row-gap: 8px; }
        }
        @media(max-width:640px) {
          .pricing-guarantee { flex-direction: column; }
          .pf-item { grid-template-columns: 1fr; gap: 8px; }
          .pricing-card { padding: 28px; }
        }
      `}</style>
    </>
  )
}

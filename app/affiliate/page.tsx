import type { Metadata } from 'next'
import Link from 'next/link'
import ClipReveal from '@/components/ClipReveal'
import AnimatedText from '@/components/AnimatedText'
import { getSiteStats } from '@/lib/site-stats'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteStats()
  return {
    title: 'Affiliate Program — Marcus Vance',
    description: `Earn ${s.commissionRate}% recurring commission promoting Marcus Vance courses. Join ${s.affiliateCount}+ affiliates generating passive income with a world-class course library.`,
  }
}

const steps = (commissionRate: number, holdDays: number) => [
  { num: '01', title: 'Create an account', desc: 'Every Marcus Vance customer is automatically enrolled in the affiliate programme. No application, no review — your referral link activates the moment you join.' },
  { num: '02', title: 'Get your link', desc: 'Find your unique tracking link and QR code in the Affiliate section of your dashboard. Marketing kit with banners, copy, and email sequences included.' },
  { num: '03', title: 'Promote', desc: 'Share your link on your blog, YouTube, email list, social media, or paid ads. We have tested creative assets that convert.' },
  { num: '04', title: 'Earn', desc: `${commissionRate}% commission on every confirmed sale. Commissions are validated after ${holdDays} days (refund window), then paid automatically on the 1st of the following month via Wise bank transfer.` },
]

export default async function AffiliatePage() {
  const stats = await getSiteStats()

  const monthlyComm = (stats.monthlyPrice * stats.commissionRate / 100).toFixed(2)
  const lifetimeComm = (stats.lifetimePrice * stats.commissionRate / 100).toFixed(2)

  const perks = [
    { label: `${stats.commissionRate}%`, desc: 'Commission rate' },
    { label: `${stats.cookieDays} days`, desc: 'Cookie duration' },
    { label: `${stats.holdDays} days`, desc: 'Commission hold' },
    { label: `$${stats.monthlyPrice}–$${stats.lifetimePrice}`, desc: 'Average order value' },
  ]

  const stepsList = steps(stats.commissionRate, stats.holdDays)

  return (
    <>
      {/* ── HERO ── */}
      <section className="aff-hero page-hero">
        <div className="container">
          <ClipReveal direction="fade">
            <span className="eyebrow">AFFILIATE PROGRAM — 2026</span>
          </ClipReveal>
          <AnimatedText
            html={`Earn ${stats.commissionRate}%.<br><em class="grad-text" style="font-style:normal">Every sale.</em>`}
            as="h1"
            className="aff-h1"
            by="chars"
            stagger={0.016}
            triggerStart="top 95%"
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p>
              Promote a course library people actually love. Earn serious commissions
              on every ${stats.monthlyPrice}–${stats.lifetimePrice} sale — with a {stats.cookieDays}-day cookie and monthly payouts.
            </p>
          </ClipReveal>
          <ClipReveal direction="fade" delay={0.5}>
            <div className="aff-hero-btns">
              <Link href="/register" className="btn-gold" style={{ fontSize: '15px', padding: '17px 40px' }}>
                Get your link →
              </Link>
              <a href="#details" className="btn-outline" style={{ fontSize: '14px', padding: '17px 36px' }}>
                See details
              </a>
            </div>
          </ClipReveal>
        </div>
      </section>

      {/* ── PERKS BAR ── */}
      <section className="aff-perks">
        {perks.map((p, i) => (
          <div key={i} className="aff-perk">
            <div className="aff-perk-n grad-text">{p.label}</div>
            <div className="aff-perk-l">{p.desc}</div>
          </div>
        ))}
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="aff-steps container" id="details">
        <ClipReveal direction="up">
          <span className="cat-num" style={{ display: 'block', marginBottom: 16 }}>HOW IT WORKS — 4 STEPS</span>
          <h2 className="aff-steps-h2">
            Simple process.<br />
            <em className="grad-text" style={{ fontStyle: 'normal' }}>Real earnings.</em>
          </h2>
        </ClipReveal>
        <div className="aff-steps-grid">
          {stepsList.map((s, i) => (
            <ClipReveal key={i} direction="up" delay={i * 0.08}>
              <div className="aff-step-card">
                <span className="aff-step-num">{s.num}</span>
                <h3 className="aff-step-title">{s.title}</h3>
                <p className="aff-step-desc">{s.desc}</p>
              </div>
            </ClipReveal>
          ))}
        </div>
      </section>

      {/* ── WHAT YOU PROMOTE ── */}
      <section className="aff-prods">
        <div className="container">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 16 }}>WHAT YOU PROMOTE</span>
            <h2 className="aff-prods-h2">
              {stats.courseCount} courses.<br />{stats.disciplineCount} disciplines.
            </h2>
          </ClipReveal>
          <ClipReveal direction="fade" delay={0.2}>
            <p className="aff-prods-sub">
              Two plans — ${stats.monthlyPrice}/month or ${stats.lifetimePrice} lifetime. You earn {stats.commissionRate}% on every sale.
              Monthly subscriptions generate recurring commissions for as long as the customer stays.
              Commissions are confirmed and paid {stats.holdDays} days after the purchase date to align with our 30-day refund window.
            </p>
          </ClipReveal>
          <div className="aff-products-grid aff-products-grid--2col">
            {[
              { plan: 'Monthly', price: `$${stats.monthlyPrice}/mo`, comm: `$${monthlyComm}/mo`, desc: 'Full access · billed monthly · cancel anytime', highlight: false, note: 'Recurring commission' },
              { plan: 'Lifetime', price: `$${stats.lifetimePrice}`, comm: `$${lifetimeComm}`, desc: 'Full access · all future courses · one payment', highlight: true, note: 'One-time commission' },
            ].map((p, i) => (
              <ClipReveal key={i} direction="up" delay={i * 0.1}>
                <div className={`aff-prod-card glass-card${p.highlight ? ' highlighted' : ''}`}>
                  {p.highlight && <div className="aff-prod-badge">Best seller</div>}
                  <div className="aff-prod-plan">{p.plan}</div>
                  <div className="aff-prod-price">{p.price}</div>
                  <div className="aff-prod-desc">{p.desc}</div>
                  <div className="aff-prod-sep" />
                  <div className="aff-prod-earn-label">{p.note}</div>
                  <div className="aff-prod-earn grad-text">{p.comm}</div>
                </div>
              </ClipReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="aff-apply container" id="apply">
        <ClipReveal direction="up">
          <span className="cat-num" style={{ display: 'block', marginBottom: 16 }}>AUTOMATIC ENROLLMENT — ZERO FRICTION</span>
          <h2 className="aff-apply-h2">
            Already a member?<br />
            <em className="grad-text" style={{ fontStyle: 'normal' }}>Your link is live.</em>
          </h2>
        </ClipReveal>
        <ClipReveal direction="fade" delay={0.2}>
          <p className="aff-apply-sub">
            Every Marcus Vance account comes with an affiliate link activated from day one.
            No application, no approval wait. Log in, go to your dashboard, and start promoting today.
            Questions? <Link href="/contact" className="aff-apply-link">Contact us →</Link>
          </p>
        </ClipReveal>
        <ClipReveal direction="up" delay={0.3}>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <Link href="/dashboard/affiliate" className="btn-gold" style={{ fontSize: 14 }}>
              Access my dashboard →
            </Link>
            <Link href="/register" className="btn-outline" style={{ fontSize: 14 }}>
              Create an account
            </Link>
          </div>
        </ClipReveal>
      </section>

      <style>{`
        .aff-hero h1, .aff-h1 {
          font-size: clamp(52px, 9vw, 120px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.9;
          margin: 24px 0 24px;
        }
        .aff-hero p { font-size: 17px; color: var(--muted); max-width: 520px; margin: 0 auto 36px; line-height: 1.75; }
        .aff-hero-btns { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }

        .aff-perks {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
        }
        .aff-perk {
          padding: 36px var(--page-px);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 6px;
          text-align: center;
        }
        .aff-perk:last-child { border-right: none; }
        .aff-perk-n {
          font-family: var(--H);
          font-size: clamp(24px, 3vw, 40px);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1;
        }
        .aff-perk-l {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .14em;
          color: var(--muted);
          text-transform: uppercase;
        }

        .aff-steps {
          padding: 100px 0;
          border-bottom: 1px solid var(--border);
        }
        .aff-steps-h2 {
          font-family: var(--H);
          font-size: clamp(36px, 5vw, 68px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          margin: 16px 0 60px;
        }
        .aff-steps-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1px;
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
          background: var(--border);
        }
        .aff-step-card {
          background: var(--bg);
          padding: 36px 28px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          transition: background .3s;
        }
        .aff-step-card:hover { background: var(--bg2); }
        .aff-step-num {
          font-family: var(--MONO);
          font-size: clamp(40px, 4vw, 60px);
          font-weight: 400;
          color: var(--border2);
          letter-spacing: -.04em;
          line-height: 1;
        }
        .aff-step-title {
          font-family: var(--H);
          font-size: 18px;
          font-weight: 800;
          letter-spacing: -.03em;
        }
        .aff-step-desc { font-size: 13px; color: var(--muted); line-height: 1.75; }

        .aff-prods {
          padding: 100px 0;
          background: var(--bg1);
          border-bottom: 1px solid var(--border);
        }
        .aff-prods-h2 {
          font-family: var(--H);
          font-size: clamp(36px, 5vw, 68px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          margin: 16px 0 20px;
        }
        .aff-prods-sub { font-size: 15px; color: var(--muted); line-height: 1.75; max-width: 600px; margin-bottom: 60px; }
        .aff-products-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }
        .aff-products-grid--2col {
          grid-template-columns: repeat(2, 1fr);
          max-width: 700px;
        }
        .aff-prod-card {
          padding: 36px 28px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          position: relative;
        }
        .aff-prod-card.highlighted {
          border-color: rgba(196,150,58,.35);
          background: linear-gradient(135deg, rgba(196,150,58,.06), var(--glass));
        }
        .aff-prod-badge {
          position: absolute;
          top: -13px;
          left: 50%;
          transform: translateX(-50%);
          background: linear-gradient(135deg, var(--gold), var(--gold2));
          color: #000;
          font-family: var(--H);
          font-weight: 800;
          font-size: 11px;
          padding: 4px 14px;
          border-radius: 100px;
          white-space: nowrap;
        }
        .aff-prod-plan {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .14em;
          color: var(--gold);
          text-transform: uppercase;
        }
        .aff-prod-price {
          font-family: var(--H);
          font-size: clamp(32px, 4vw, 48px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 1;
        }
        .aff-prod-desc { font-size: 13px; color: var(--muted); }
        .aff-prod-sep { height: 1px; background: var(--border); margin: 12px 0; }
        .aff-prod-earn-label { font-family: var(--MONO); font-size: 9px; letter-spacing: .14em; color: var(--muted); text-transform: uppercase; }
        .aff-prod-earn {
          font-family: var(--H);
          font-size: clamp(24px, 3vw, 36px);
          font-weight: 900;
          letter-spacing: -0.04em;
        }

        .aff-apply {
          padding: 100px 0 120px;
        }
        .aff-apply-h2 {
          font-family: var(--H);
          font-size: clamp(36px, 5vw, 68px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          margin: 16px 0 20px;
        }
        .aff-apply-sub {
          font-size: 15px;
          color: var(--muted);
          line-height: 1.75;
          max-width: 560px;
          margin-bottom: 40px;
        }
        .aff-apply-link { color: var(--gold2); text-decoration: none; }
        .aff-apply-link:hover { color: var(--gold3); }
        .aff-form {
          max-width: 700px;
          padding: 48px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .aff-form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .aff-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .aff-input {
          background: rgba(255,255,255,.03);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 12px 16px;
          font-family: var(--B);
          font-size: 14px;
          color: var(--fg);
          outline: none;
          transition: border-color .2s;
          width: 100%;
        }
        .aff-input:focus { border-color: rgba(196,150,58,.4); }
        .aff-input::placeholder { color: var(--dim); }
        .aff-textarea { resize: vertical; min-height: 100px; }

        @media (max-width: 1024px) {
          .aff-steps-grid { grid-template-columns: repeat(2, 1fr); }
          .aff-products-grid { grid-template-columns: 1fr; max-width: 480px; }
          .aff-products-grid--2col { grid-template-columns: 1fr; max-width: 420px; }
        }
        @media (max-width: 768px) {
          .aff-perks { grid-template-columns: repeat(2, 1fr); }
          .aff-perk:nth-child(2) { border-right: none; }
          .aff-steps { padding: 72px 0; }
          .aff-prods { padding: 72px 0; }
          .aff-apply { padding: 72px 0 80px; }
          .aff-form { padding: 32px 24px; }
          .aff-form-row { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .aff-steps-grid { grid-template-columns: 1fr; }
          .aff-hero-btns { flex-direction: column; align-items: center; }
          .aff-perks { grid-template-columns: 1fr 1fr; }
        }
      `}</style>
    </>
  )
}

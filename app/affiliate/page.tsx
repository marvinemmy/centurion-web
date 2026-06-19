import type { Metadata } from 'next'
import Link from 'next/link'
import RevealSection from '@/components/RevealSection'

export const revalidate = 86400

export const metadata: Metadata = {
  title: 'Affiliate Program — Marcus Vance Network',
  description: 'Earn 20% commission on every sale you refer. Join the Marcus Vance affiliate program — promote the #1 business education app and get paid monthly.',
  openGraph: {
    title: 'Affiliate Program — Marcus Vance Network',
    description: 'Earn 20% commission on every sale. Promote the Marcus Vance app to your audience — entrepreneurs, marketers, and operators.',
  },
}

const STEPS = [
  {
    n: '01',
    title: 'Download the app.',
    desc: 'Install Marcus Vance on Android. Open the affiliate section in your dashboard to generate your unique referral link instantly.',
  },
  {
    n: '02',
    title: 'Share your link.',
    desc: 'Your referral link is `marcusvance.com/?ref=YOURCODE`. Share it on YouTube, Instagram, email, blog, podcast — any channel you own.',
  },
  {
    n: '03',
    title: 'Get paid.',
    desc: 'Every time someone purchases gems or Unlimited access through your link, you earn 20% commission. Payouts processed monthly, minimum $50.',
  },
]

const STATS = [
  { n: '20%', l: 'Commission rate' },
  { n: '$50', l: 'Minimum payout' },
  { n: '30', l: 'Day cookie window' },
  { n: '200+', l: 'Active affiliates' },
]

const FAQ = [
  {
    q: 'Who can join the affiliate program?',
    a: 'Anyone who downloads the Marcus Vance app can apply. Once approved, you get access to your referral dashboard, custom link, and real-time analytics.',
  },
  {
    q: 'What do I earn commissions on?',
    a: 'You earn 20% on all gem pack purchases (from $25 to $200) and on the $299 Unlimited one-time access — referred through your unique link.',
  },
  {
    q: 'How are payouts processed?',
    a: 'Payouts are processed monthly. Once you reach $50 in pending earnings, you can request a transfer via your payment method of choice.',
  },
  {
    q: 'How long does the referral cookie last?',
    a: 'Your referral cookie is active for 30 days. Any purchase made within 30 days of clicking your link counts toward your commission.',
  },
  {
    q: 'Is there a cap on earnings?',
    a: 'No cap. The more you refer, the more you earn. Top affiliates generate $2,000–$8,000/month through consistent promotion.',
  },
]

const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map(f => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
}

export default function AffiliatePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />

      {/* ── HERO ── */}
      <section className="aff-hero">
        <div className="container">
          <RevealSection>
            <span className="eyebrow">AFFILIATE PROGRAM — MARCUS VANCE</span>
            <h1 className="aff-h1">
              Earn 20%.<br />
              <em className="grad-text" style={{ fontStyle: 'normal' }}>Every sale.</em>
            </h1>
            <p className="aff-sub">
              Promote the #1 business education app to your audience. Entrepreneurs, marketers,
              operators — your referral link earns you 20% of every purchase, month after month.
            </p>
            <Link href="/download" className="btn-gold" style={{ marginTop: 32, display: 'inline-flex' }}>
              Join Free — Download App →
            </Link>
          </RevealSection>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section className="aff-stats">
        {STATS.map((s, i) => (
          <div key={i} className="aff-stat">
            <span className="aff-stat-n grad-text">{s.n}</span>
            <span className="aff-stat-l">{s.l}</span>
          </div>
        ))}
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="aff-how">
        <div className="container">
          <RevealSection>
            <span className="eyebrow" style={{ display: 'block', marginBottom: 20 }}>HOW IT WORKS — 3 STEPS</span>
          </RevealSection>
          <div className="aff-steps">
            {STEPS.map((s, i) => (
              <RevealSection key={i} className={`reveal-d${i + 1}`}>
                <div className="aff-step glass-card">
                  <span className="aff-step-n grad-text">{s.n}</span>
                  <h3 className="aff-step-title">{s.title}</h3>
                  <p className="aff-step-desc">{s.desc}</p>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── COMMISSION TABLE ── */}
      <section className="aff-table-section">
        <div className="container">
          <RevealSection>
            <span className="eyebrow" style={{ display: 'block', marginBottom: 20 }}>COMMISSION STRUCTURE</span>
          </RevealSection>
          <RevealSection className="reveal-d2">
            <div className="aff-table glass-card">
              <div className="aff-table-header">
                <span>Product</span>
                <span>Price</span>
                <span>Your Commission (20%)</span>
              </div>
              {[
                { product: 'Gems Pack — Starter',  price: '$25',  commission: '$5.00' },
                { product: 'Gems Pack — Growth',   price: '$45',  commission: '$9.00' },
                { product: 'Gems Pack — Pro',      price: '$85',  commission: '$17.00' },
                { product: 'Gems Pack — Elite',    price: '$200', commission: '$40.00' },
                { product: 'Unlimited Access',     price: '$299', commission: '$59.80' },
              ].map((r, i) => (
                <div key={i} className={`aff-table-row${r.product === 'Unlimited Access' ? ' aff-table-row--highlight' : ''}`}>
                  <span className="aff-table-product">{r.product}</span>
                  <span className="aff-table-price">{r.price}</span>
                  <span className="aff-table-commission grad-text">{r.commission}</span>
                </div>
              ))}
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="aff-faq">
        <div className="container">
          <RevealSection>
            <span className="eyebrow" style={{ display: 'block', marginBottom: 40 }}>FREQUENTLY ASKED — AFFILIATE FAQ</span>
          </RevealSection>
          <div className="aff-faq-list">
            {FAQ.map((f, i) => (
              <RevealSection key={i} className={`reveal-d${Math.min(i + 1, 4)}`}>
                <div className="aff-faq-item glass-card">
                  <h3 className="aff-faq-q">{f.q}</h3>
                  <p className="aff-faq-a">{f.a}</p>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── CLOSING CTA ── */}
      <section className="aff-cta">
        <div className="container">
          <RevealSection>
            <div className="aff-cta-inner glass-card">
              <div>
                <span className="eyebrow" style={{ color: 'var(--gold2)' }}>START EARNING — JOIN TODAY</span>
                <h2 className="aff-cta-title">Your audience. Your commission.</h2>
                <p className="aff-cta-sub">
                  Download the app, open your affiliate dashboard, generate your link.
                  First sale in under 24 hours for most affiliates.
                </p>
              </div>
              <div className="aff-cta-btns">
                <Link href="/download" className="btn-gold">
                  Download App →
                </Link>
                <Link href="/pricing" className="aff-link-secondary">
                  View pricing →
                </Link>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      <style>{`
        .aff-hero {
          padding: calc(var(--nav-h) + 100px) 0 100px;
          border-bottom: 1px solid var(--border);
          background: radial-gradient(ellipse 60% 40% at 50% 0%, rgba(196,150,58,0.07) 0%, transparent 65%);
        }
        .aff-h1 {
          font-family: var(--H);
          font-size: clamp(64px, 12vw, 140px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.9;
          margin: 24px 0 28px;
        }
        .aff-sub {
          color: var(--muted);
          font-size: 17px;
          line-height: 1.75;
          max-width: 520px;
        }

        .aff-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          border-bottom: 1px solid var(--border);
          border-left: 1px solid var(--border);
        }
        .aff-stat {
          padding: 32px;
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .aff-stat-n {
          font-family: var(--H);
          font-size: clamp(28px, 3vw, 48px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 1;
        }
        .aff-stat-l {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .14em;
          text-transform: uppercase;
          color: var(--muted);
        }

        .aff-how { padding: 80px 0; border-bottom: 1px solid var(--border); }
        .aff-steps {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-top: 40px;
        }
        .aff-step { padding: 32px; }
        .aff-step-n {
          font-family: var(--H);
          font-size: 48px;
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 1;
          display: block;
          margin-bottom: 16px;
        }
        .aff-step-title {
          font-family: var(--H);
          font-size: 20px;
          font-weight: 700;
          letter-spacing: -0.02em;
          margin-bottom: 12px;
        }
        .aff-step-desc { color: var(--muted); font-size: 14px; line-height: 1.75; }

        .aff-table-section { padding: 80px 0; border-bottom: 1px solid var(--border); }
        .aff-table { overflow: hidden; }
        .aff-table-header {
          display: grid;
          grid-template-columns: 1fr auto auto;
          gap: 16px;
          padding: 14px 24px;
          background: rgba(196,150,58,0.06);
          border-bottom: 1px solid var(--border);
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .14em;
          text-transform: uppercase;
          color: var(--gold2);
        }
        .aff-table-header span:nth-child(2),
        .aff-table-header span:nth-child(3) { text-align: right; }
        .aff-table-row {
          display: grid;
          grid-template-columns: 1fr auto auto;
          gap: 16px;
          padding: 18px 24px;
          border-bottom: 1px solid var(--border);
          align-items: center;
        }
        .aff-table-row:last-child { border-bottom: none; }
        .aff-table-row--highlight { background: rgba(196,150,58,0.04); }
        .aff-table-product { font-size: 14px; color: var(--fg2); }
        .aff-table-price {
          font-family: var(--MONO);
          font-size: 13px;
          color: var(--muted);
          text-align: right;
        }
        .aff-table-commission {
          font-family: var(--H);
          font-size: 16px;
          font-weight: 700;
          text-align: right;
        }

        .aff-faq { padding: 80px 0; border-bottom: 1px solid var(--border); }
        .aff-faq-list { display: flex; flex-direction: column; gap: 12px; max-width: 800px; margin-top: 0; }
        .aff-faq-item { padding: 28px 32px; }
        .aff-faq-q { font-family: var(--H); font-size: 16px; font-weight: 700; letter-spacing: -0.01em; margin-bottom: 10px; }
        .aff-faq-a { color: var(--muted); font-size: 14px; line-height: 1.8; }

        .aff-cta { padding: 80px 0 120px; }
        .aff-cta-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 40px;
          padding: 56px 64px;
          flex-wrap: wrap;
        }
        .aff-cta-title {
          font-family: var(--H);
          font-size: clamp(24px, 3.5vw, 44px);
          font-weight: 900;
          letter-spacing: -0.04em;
          margin: 12px 0;
        }
        .aff-cta-sub { color: var(--muted); font-size: 15px; line-height: 1.75; max-width: 420px; }
        .aff-cta-btns { display: flex; flex-direction: column; gap: 12px; align-items: flex-start; flex-shrink: 0; }
        .aff-link-secondary {
          font-family: var(--MONO);
          font-size: 11px;
          letter-spacing: .08em;
          color: var(--gold2);
          text-decoration: none;
          text-transform: uppercase;
        }
        .aff-link-secondary:hover { opacity: .75; }

        .btn-gold {
          display: inline-flex;
          align-items: center;
          background: linear-gradient(135deg, var(--gold), var(--gold2));
          color: #000;
          font-family: var(--MONO);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: .1em;
          text-transform: uppercase;
          padding: 16px 32px;
          border-radius: 100px;
          text-decoration: none;
          transition: opacity .2s, transform .2s;
          white-space: nowrap;
        }
        .btn-gold:hover { opacity: .88; transform: translateY(-1px); }

        @media (max-width: 900px) {
          .aff-stats { grid-template-columns: repeat(2, 1fr); }
          .aff-stat:nth-child(2) { border-right: none; }
          .aff-stat:nth-child(3) { border-top: 1px solid var(--border); }
          .aff-steps { grid-template-columns: 1fr; }
          .aff-cta-inner { padding: 40px 32px; }
        }
        @media (max-width: 600px) {
          .aff-stats { grid-template-columns: 1fr 1fr; }
          .aff-table-header, .aff-table-row { grid-template-columns: 1fr auto; }
          .aff-table-header span:nth-child(2), .aff-table-row .aff-table-price { display: none; }
          .aff-cta-inner { flex-direction: column; align-items: flex-start; }
        }
      `}</style>
    </>
  )
}

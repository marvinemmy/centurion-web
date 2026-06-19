import type { Metadata } from 'next'
import Link from 'next/link'
import RevealSection from '@/components/RevealSection'

export const metadata: Metadata = {
  title: 'Pricing — Marcus Vance Network',
  description: 'Earn credits for free by contributing to the P2P network, or unlock everything instantly with a one-time Unlimited pass. No subscription, no monthly fees.',
  openGraph: {
    title: 'Pricing — Marcus Vance Network',
    description: 'Free credits via P2P. Instant access via Gems. Full library via Unlimited — $299 one-time.',
  },
}

const JSON_LD_FAQ = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What are gems?',
      acceptedAnswer: { '@type': 'Answer', text: 'Gems are the currency of Marcus Vance Network. Use 2 gems to unlock a course, 1 gem to unlock a podcast. Gems never expire.' },
    },
    {
      '@type': 'Question',
      name: 'How do I earn free credits?',
      acceptedAnswer: { '@type': 'Answer', text: 'Download the app. During idle periods (night, standby, charging + WiFi), your device contributes to the P2P network and earns credits automatically. No action required.' },
    },
    {
      '@type': 'Question',
      name: 'Is Unlimited really a one-time purchase?',
      acceptedAnswer: { '@type': 'Answer', text: 'Yes. Pay once ($299), access everything forever — all current and future content. No subscription, no renewal.' },
    },
    {
      '@type': 'Question',
      name: 'Do gems expire?',
      acceptedAnswer: { '@type': 'Answer', text: 'No. Gems stay in your account until you use them.' },
    },
  ],
}

const JSON_LD_PRODUCT = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'Marcus Vance Network — Unlimited Access',
  description: 'One-time purchase for lifetime access to all courses, podcasts, and AI advisor on Marcus Vance Network.',
  offers: {
    '@type': 'Offer',
    priceCurrency: 'USD',
    price: '299',
    priceValidUntil: '2027-12-31',
    availability: 'https://schema.org/InStock',
    url: 'https://marcusvance.com/pricing',
  },
}

const GEM_LOTS = [
  { gems: 5,  price: 25,  label: 'Starter',  courses: 2,  podcasts: 5,  popular: false },
  { gems: 10, price: 45,  label: 'Builder',  courses: 5,  podcasts: 10, popular: false },
  { gems: 20, price: 85,  label: 'Growth',   courses: 10, podcasts: 20, popular: true  },
  { gems: 50, price: 200, label: 'Elite',    courses: 25, podcasts: 50, popular: false },
]

const FREE_FEATURES = [
  'P2P node credits — earn while your device is idle',
  '2 gems = 1 course unlock',
  '1 gem = 1 podcast unlock',
  'Progress sync across all devices',
  'AI advisor (limited queries)',
]

const UNLIMITED_FEATURES = [
  'Every course — no credits needed',
  'Every podcast — unlimited access',
  'AI advisor — unlimited queries',
  'Offline downloads, no restrictions',
  'Early access to new content',
  'Priority support',
]

const FAQ = [
  {
    q: 'What are gems?',
    a: 'Gems are the currency of Marcus Vance Network. Use 2 gems to unlock a course, 1 gem to unlock a podcast. Gems never expire.',
  },
  {
    q: 'How do I earn free credits?',
    a: 'Download the app. During idle periods (night, standby, charging + WiFi), your device contributes to the P2P network and earns credits automatically. No action required.',
  },
  {
    q: 'Is Unlimited really one-time?',
    a: 'Yes. Pay once, access everything forever — all current and future content. No subscription, no renewal.',
  },
  {
    q: 'Do gems expire?',
    a: 'No. Gems stay in your account until you use them.',
  },
  {
    q: 'Which devices are supported?',
    a: 'Android APK (direct download — no Play Store required). iOS and Web in development.',
  },
]

export default function PricingPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD_FAQ) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD_PRODUCT) }}
      />
      {/* Hero */}
      <section className="pricing-hero">
        <div className="container">
          <RevealSection>
            <span className="eyebrow">ACCESS — PRICING</span>
            <h1>
              Simple.<br />
              <em className="grad-text">Transparent.</em>
            </h1>
            <p className="pricing-hero-sub">
              Earn credits for free via P2P contribution. Or unlock everything instantly.<br />
              No subscription. No hidden fees.
            </p>
          </RevealSection>
        </div>
      </section>

      {/* Free Tier */}
      <section className="pricing-section">
        <div className="container">
          <RevealSection>
            <div className="pricing-free-card">
              <div className="pfc-left">
                <span className="eyebrow" style={{ color: 'var(--gold2)' }}>FREE TIER</span>
                <h2 className="pfc-title">Earn credits.<br />Access content.</h2>
                <p className="pfc-desc">
                  Download the app. During idle time (charging + WiFi), your device contributes to
                  the distributed P2P network — and earns gems automatically.
                </p>
                <Link href="/download" className="btn-primary" style={{ marginTop: 24, display: 'inline-flex' }}>
                  Download Free →
                </Link>
              </div>
              <div className="pfc-right">
                {FREE_FEATURES.map(f => (
                  <div key={f} className="pfc-feature">
                    <span className="pfc-check">✦</span>
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* Gems Packs */}
      <section className="pricing-section pricing-gems">
        <div className="container">
          <RevealSection>
            <span className="eyebrow">INSTANT ACCESS</span>
            <h2 className="pricing-section-title">Gems Packs</h2>
            <p className="pricing-section-sub">
              Buy gems once. Unlock courses and podcasts at your own pace. Gems never expire.
            </p>
          </RevealSection>

          <div className="gems-grid">
            {GEM_LOTS.map(lot => (
              <RevealSection key={lot.gems}>
                <div className={`gem-card glass-card${lot.popular ? ' gem-card--popular' : ''}`}>
                  {lot.popular && <div className="gem-popular-badge">MOST POPULAR</div>}
                  <div className="gem-label">{lot.label}</div>
                  <div className="gem-price">
                    <span className="gem-price-currency">$</span>
                    <span className="gem-price-num">{lot.price}</span>
                  </div>
                  <div className="gem-gems">
                    <span className="gem-count">{lot.gems}</span>
                    <span className="gem-count-label">gems</span>
                  </div>
                  <div className="gem-divider" />
                  <div className="gem-breakdown">
                    <div className="gem-row">
                      <span className="gem-row-icon">◈</span>
                      <span>Unlock up to <strong>{lot.courses}</strong> courses</span>
                    </div>
                    <div className="gem-row">
                      <span className="gem-row-icon">◉</span>
                      <span>Unlock up to <strong>{lot.podcasts}</strong> podcasts</span>
                    </div>
                    <div className="gem-row">
                      <span className="gem-row-icon">✦</span>
                      <span>Never expires</span>
                    </div>
                  </div>
                  <Link href="/download" className={lot.popular ? 'btn-primary' : 'btn-outline'} style={{ marginTop: 20 }}>
                    Get {lot.gems} Gems →
                  </Link>
                </div>
              </RevealSection>
            ))}
          </div>

          <p className="gems-note">
            2 gems = 1 course · 1 gem = 1 podcast · All prices in USD
          </p>
        </div>
      </section>

      {/* Unlimited */}
      <section className="pricing-section pricing-unlimited">
        <div className="container">
          <RevealSection>
            <div className="unlimited-card">
              <div className="unlimited-badge">ONE-TIME PURCHASE</div>
              <h2 className="unlimited-title">Unlimited</h2>
              <p className="unlimited-desc">
                Pay once. Access everything — every course, every podcast, every AI feature — forever.
                No subscription. No renewal.
              </p>
              <div className="unlimited-price">
                <span className="ul-currency">$</span>
                <span className="ul-amount">299</span>
                <span className="ul-period">once</span>
              </div>
              <div className="unlimited-features">
                {UNLIMITED_FEATURES.map(f => (
                  <div key={f} className="ul-feature">
                    <span className="pfc-check">✦</span>
                    <span>{f}</span>
                  </div>
                ))}
              </div>
              <Link href="/download" className="btn-primary btn-xl" style={{ marginTop: 32 }}>
                Get Unlimited Access →
              </Link>
              <p className="unlimited-note">Available in-app after download</p>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* Comparison */}
      <section className="pricing-section">
        <div className="container">
          <RevealSection>
            <span className="eyebrow">COMPARE</span>
            <h2 className="pricing-section-title">Which plan is right for you?</h2>
          </RevealSection>

          <RevealSection>
            <div className="compare-table">
              <div className="compare-row compare-header">
                <div className="compare-feat">Feature</div>
                <div className="compare-col">Free</div>
                <div className="compare-col">Gems</div>
                <div className="compare-col compare-col--highlight">Unlimited</div>
              </div>
              {[
                ['Course access',        '✦ Earn credits',  '✦ Per unlock', '✦ All courses'],
                ['Podcast access',       '✦ Earn credits',  '✦ Per unlock', '✦ All podcasts'],
                ['AI advisor',           'Limited',          'Limited',      '✦ Unlimited'],
                ['Offline downloads',    '✦',               '✦',            '✦'],
                ['New content',          '✦ Earn access',   '✦ Buy gems',   '✦ Instant'],
                ['P2P node rewards',     '✦',               '✦',            '✦'],
                ['Cost',                 '$0',              'From $25',     '$299 once'],
              ].map(([feat, free, gems, unlimited]) => (
                <div key={String(feat)} className="compare-row">
                  <div className="compare-feat">{feat}</div>
                  <div className="compare-col">{free}</div>
                  <div className="compare-col">{gems}</div>
                  <div className="compare-col compare-col--highlight">{unlimited}</div>
                </div>
              ))}
            </div>
          </RevealSection>
        </div>
      </section>

      {/* FAQ */}
      <section className="pricing-section">
        <div className="container pricing-faq-wrap">
          <RevealSection>
            <span className="eyebrow">FAQ</span>
            <h2 className="pricing-section-title">Questions</h2>
          </RevealSection>

          <div className="faq-list">
            {FAQ.map(item => (
              <RevealSection key={item.q}>
                <div className="faq-item glass-card">
                  <div className="faq-q">{item.q}</div>
                  <div className="faq-a">{item.a}</div>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="pricing-section pricing-cta">
        <div className="container">
          <RevealSection>
            <span className="eyebrow">GET STARTED</span>
            <h2 className="pricing-section-title">Start free. Scale when ready.</h2>
            <p className="pricing-section-sub">
              Download the app and start earning credits today. No credit card required.
            </p>
            <div className="pricing-cta-btns">
              <Link href="/download" className="btn-primary btn-xl">
                Download Free →
              </Link>
              <Link href="/intelligence" className="btn-outline">
                How credits work
              </Link>
            </div>
            <p className="pricing-affiliate-note">
              Have an audience? <Link href="/affiliate" className="pricing-affiliate-link">Earn 20% commission as an affiliate →</Link>
            </p>
          </RevealSection>
        </div>
      </section>

      <style>{`
        .pricing-hero { padding: 120px 0 80px; }
        .pricing-hero h1 {
          font-size: clamp(56px, 9vw, 112px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 0.92;
          margin: 20px 0;
        }
        .pricing-hero-sub {
          font-size: 17px;
          color: var(--muted);
          line-height: 1.75;
          max-width: 520px;
          margin-top: 8px;
        }

        .pricing-section { padding: 60px 0; }
        .pricing-section-title {
          font-family: var(--H);
          font-size: clamp(28px, 4vw, 44px);
          font-weight: 900;
          letter-spacing: -0.04em;
          margin: 12px 0 8px;
        }
        .pricing-section-sub { color: var(--muted); max-width: 520px; line-height: 1.7; }

        /* Free card */
        .pricing-free-card {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 60px;
          align-items: center;
          background: var(--glass);
          border: 1px solid var(--border);
          border-radius: 24px;
          padding: 56px;
        }
        .pfc-title {
          font-family: var(--H);
          font-size: clamp(28px, 3.5vw, 44px);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1.05;
          margin: 12px 0 16px;
        }
        .pfc-desc { color: var(--muted); line-height: 1.7; font-size: 15px; }
        .pfc-feature {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 0;
          border-bottom: 1px solid var(--border);
          font-size: 14px;
          color: var(--fg2);
        }
        .pfc-feature:last-child { border-bottom: none; }
        .pfc-check { color: var(--gold2); flex-shrink: 0; }

        /* Gems grid */
        .pricing-gems { background: var(--bg1); }
        .gems-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-top: 48px;
        }
        .gem-card {
          position: relative;
          display: flex;
          flex-direction: column;
          padding: 32px 24px;
          border-radius: 20px;
          overflow: hidden;
        }
        .gem-card--popular {
          border-color: rgba(196,150,58,.35) !important;
          background: rgba(196,150,58,.06) !important;
        }
        .gem-popular-badge {
          position: absolute;
          top: 0; left: 0; right: 0;
          background: linear-gradient(90deg, var(--gold), var(--gold2));
          color: #000;
          font-family: var(--MONO);
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .15em;
          text-align: center;
          padding: 5px;
        }
        .gem-label {
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .12em;
          text-transform: uppercase;
          color: var(--muted);
          margin-top: 8px;
        }
        .gem-price {
          display: flex;
          align-items: flex-start;
          gap: 2px;
          margin: 12px 0 4px;
        }
        .gem-price-currency { font-size: 20px; font-weight: 700; margin-top: 6px; color: var(--fg2); }
        .gem-price-num {
          font-family: var(--H);
          font-size: 52px;
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 1;
        }
        .gem-gems { display: flex; align-items: baseline; gap: 4px; margin-bottom: 16px; }
        .gem-count {
          font-family: var(--MONO);
          font-size: 22px;
          font-weight: 700;
          color: var(--gold2);
        }
        .gem-count-label { font-family: var(--MONO); font-size: 11px; color: var(--muted); }
        .gem-divider { height: 1px; background: var(--border); margin: 12px 0; }
        .gem-breakdown { display: flex; flex-direction: column; gap: 8px; flex: 1; }
        .gem-row { display: flex; align-items: center; gap: 10px; font-size: 13px; color: var(--muted); }
        .gem-row strong { color: var(--fg2); }
        .gem-row-icon { color: var(--gold); font-size: 10px; flex-shrink: 0; }
        .gems-note {
          text-align: center;
          margin-top: 32px;
          font-family: var(--MONO);
          font-size: 11px;
          color: var(--muted);
          letter-spacing: .08em;
        }

        /* Unlimited */
        .pricing-unlimited { background: var(--bg); }
        .unlimited-card {
          max-width: 640px;
          margin: 0 auto;
          text-align: center;
          padding: 64px 48px;
          background: linear-gradient(135deg, rgba(196,150,58,.08) 0%, rgba(196,150,58,.03) 100%);
          border: 1px solid rgba(196,150,58,.25);
          border-radius: 28px;
        }
        .unlimited-badge {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .18em;
          text-transform: uppercase;
          color: var(--gold2);
          background: rgba(196,150,58,.12);
          display: inline-block;
          padding: 5px 14px;
          border-radius: 100px;
          border: 1px solid rgba(196,150,58,.2);
          margin-bottom: 20px;
        }
        .unlimited-title {
          font-family: var(--H);
          font-size: clamp(36px, 6vw, 64px);
          font-weight: 900;
          letter-spacing: -0.04em;
          margin-bottom: 16px;
        }
        .unlimited-desc { color: var(--muted); line-height: 1.7; font-size: 15px; max-width: 480px; margin: 0 auto; }
        .unlimited-price {
          display: flex;
          align-items: flex-start;
          justify-content: center;
          gap: 4px;
          margin: 28px 0;
        }
        .ul-currency { font-size: 24px; font-weight: 700; margin-top: 10px; }
        .ul-amount {
          font-family: var(--H);
          font-size: 80px;
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 1;
          background: linear-gradient(135deg, var(--gold), var(--gold3));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .ul-period { align-self: flex-end; margin-bottom: 14px; color: var(--muted); font-size: 14px; }
        .unlimited-features {
          display: flex;
          flex-direction: column;
          gap: 10px;
          text-align: left;
          max-width: 360px;
          margin: 0 auto;
        }
        .ul-feature { display: flex; align-items: center; gap: 10px; font-size: 14px; color: var(--fg2); }
        .unlimited-note { font-size: 12px; color: var(--muted); margin-top: 12px; }

        /* Compare table */
        .compare-table {
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
          margin-top: 40px;
        }
        .compare-row {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1.2fr;
          border-bottom: 1px solid var(--border);
        }
        .compare-row:last-child { border-bottom: none; }
        .compare-header {
          background: var(--bg2);
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--muted);
        }
        .compare-feat, .compare-col {
          padding: 14px 20px;
          font-size: 14px;
          border-right: 1px solid var(--border);
        }
        .compare-col { text-align: center; color: var(--muted); }
        .compare-col:last-child { border-right: none; }
        .compare-feat { font-weight: 500; color: var(--fg2); }
        .compare-col--highlight {
          background: rgba(196,150,58,.05);
          color: var(--fg);
          font-weight: 600;
        }
        .compare-header .compare-col--highlight { color: var(--gold2); background: rgba(196,150,58,.08); }

        /* FAQ */
        .pricing-faq-wrap { max-width: 720px; margin: 0 auto; }
        .faq-list { display: flex; flex-direction: column; gap: 12px; margin-top: 40px; }
        .faq-item { padding: 24px 28px; border-radius: 16px; }
        .faq-q { font-weight: 700; font-size: 15px; margin-bottom: 8px; }
        .faq-a { font-size: 14px; color: var(--muted); line-height: 1.7; }

        /* Bottom CTA */
        .pricing-cta { padding: 100px 0; text-align: center; }
        .pricing-cta .eyebrow { margin-bottom: 8px; }
        .pricing-cta .pricing-section-title { margin: 12px auto; }
        .pricing-cta .pricing-section-sub { margin: 8px auto 32px; }
        .pricing-affiliate-note {
          margin-top: 24px;
          font-size: 13px;
          color: var(--muted);
        }
        .pricing-affiliate-link {
          color: var(--gold2);
          text-decoration: none;
          transition: opacity .2s;
        }
        .pricing-affiliate-link:hover { opacity: .75; }
        .pricing-cta-btns { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }

        /* Buttons */
        .btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: linear-gradient(135deg, var(--gold), var(--gold2));
          color: #000;
          font-family: var(--MONO);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .1em;
          text-transform: uppercase;
          padding: 14px 28px;
          border-radius: 100px;
          text-decoration: none;
          transition: opacity .2s, transform .2s;
        }
        .btn-primary:hover { opacity: .88; transform: translateY(-1px); }
        .btn-primary.btn-xl { padding: 18px 40px; font-size: 13px; }
        .btn-outline {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid var(--border2);
          color: var(--fg2);
          font-family: var(--MONO);
          font-size: 11px;
          font-weight: 600;
          letter-spacing: .08em;
          text-transform: uppercase;
          padding: 14px 28px;
          border-radius: 100px;
          text-decoration: none;
          transition: border-color .2s, color .2s;
        }
        .btn-outline:hover { border-color: var(--gold); color: var(--gold2); }

        @media(max-width: 1024px) {
          .gems-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media(max-width: 768px) {
          .pricing-free-card { grid-template-columns: 1fr; gap: 40px; padding: 36px 24px; }
          .compare-row { grid-template-columns: 1.5fr 1fr 1fr 1fr; }
          .compare-feat, .compare-col { padding: 12px 10px; font-size: 12px; }
          .unlimited-card { padding: 40px 24px; }
        }
        @media(max-width: 640px) {
          .gems-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import ClipReveal from '@/components/ClipReveal'
import AnimatedText from '@/components/AnimatedText'
import AnimatedCounter from '@/components/AnimatedCounter'
import DownloadButtons from '@/components/DownloadButtons'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Earn 20% on Every Referral. Free to Start. — Marcus Vance',
  description:
    'Share the Marcus Vance app and earn 20% commission on every Gems or Unlimited purchase. No investment required. Paid via Wise or USDT.',
  robots: { index: true, follow: true },
}

const STEPS = [
  { num: '01', title: 'Download the app', desc: 'Get your free affiliate link from the app\'s referral section. Takes 2 minutes. No approval process.' },
  { num: '02', title: 'Share your link', desc: 'Post it, DM it, embed it. Every click is tracked for 30 days. Every purchase through your link earns you 20%.' },
  { num: '03', title: 'Earn 20% commission', desc: 'Someone buys Gems or Unlimited through your link — you earn 20%. Tracked in real time in your dashboard.' },
  { num: '04', title: 'Withdraw at $50+', desc: 'Minimum payout is $50. Paid via Wise or USDT. No delays, no holding periods, no hidden deductions.' },
]

const RATES = [
  { tier: 'GEMS — 1,000', price: '$9.99', earn: '$2.00', note: 'Per sale' },
  { tier: 'GEMS — 5,000', price: '$34.99', earn: '$7.00', note: 'Per sale' },
  { tier: 'UNLIMITED', price: '$59.99', earn: '$12.00', note: 'Per sale' },
  { tier: 'UNLIMITED — ANNUAL', price: '$199.99', earn: '$40.00', note: 'Per sale' },
]

const FAQ = [
  { q: 'Do I need to invest anything?', a: 'No. Download the app for free. Get your link for free. Earn 20% with zero upfront cost.' },
  { q: 'How are referrals tracked?', a: 'Your unique link includes a tracking token with a 30-day cookie. If the user buys within 30 days of clicking your link, you earn the commission.' },
  { q: 'When and how do I get paid?', a: 'Payouts process when your balance hits $50. Payment via Wise or USDT. Most payouts process within 48 hours.' },
  { q: 'Is there a cap on earnings?', a: 'No. No monthly limit, no referral cap, no tiers. 20% on every sale you generate, indefinitely.' },
  { q: 'Can I share on social media?', a: 'Yes. Anywhere you have an audience — Instagram, YouTube, TikTok, LinkedIn, newsletters, WhatsApp groups. If your link converts, you earn.' },
]

const MQ = ['20% COMMISSION','FREE TO JOIN','PAID VIA WISE','USDT PAYOUTS','30-DAY COOKIE','REAL-TIME TRACKING','NO CAP ON EARNINGS','1,400+ COURSES FREE','P2P NETWORK','MARCUS VANCE']

export default function LandingFPage() {
  return (
    <>
      {/* ── HERO ─────────────────────────── */}
      <section className="lf-hero">
        <div className="lf-hero-bg" />
        <div className="lf-hero-grid" aria-hidden />
        <div className="container lf-hero-inner">
          <ClipReveal direction="fade">
            <div className="lf-hero-badge">
              <span className="lf-live-dot" />
              <span className="cat-num">AFFILIATE PROGRAM · 20% COMMISSION · FREE TO JOIN</span>
            </div>
          </ClipReveal>
          <AnimatedText
            html={`Share the app.<br>Earn 20%<br><em class="grad-text" style="font-style:normal">per sale.</em>`}
            as="h1"
            className="lf-hero-h1"
            by="words"
            stagger={0.07}
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p className="lf-hero-sub">
              Refer a user who buys Gems or Unlimited. Earn 20% commission — tracked in real time,
              paid via Wise or USDT. No investment. No approval. No cap.
            </p>
            <div className="lf-hero-actions">
              <DownloadButtons size="lg" />
              <Link href="/download" className="btn-outline" style={{ fontSize: 14 }}>Get my affiliate link →</Link>
            </div>
            <div className="lf-hero-trust">
              {['Free to join', '20% commission', 'Paid via Wise/USDT', '30-day cookie'].map((item, i) => (
                <span key={i} className="lf-trust-chip"><span className="lf-trust-check">✓</span>{item}</span>
              ))}
            </div>
          </ClipReveal>
        </div>
      </section>

      {/* ── MARQUEE ──────────────────────── */}
      <div className="lf-mq-wrap">
        <div className="lf-mq-inner">
          {[...MQ, ...MQ].map((t, i) => (
            <span key={i} className="lf-mq-item">{t}<span className="lf-mq-dot"> ·</span></span>
          ))}
        </div>
      </div>

      {/* ── COMMISSION TABLE ─────────────── */}
      <section className="lf-rates-section">
        <div className="lf-rates-header">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>02 / COMMISSION RATES</span>
            <h2 className="lf-rates-title">
              What you earn.<br />
              <em className="grad-text" style={{ fontStyle: 'normal' }}>Per sale.</em>
            </h2>
          </ClipReveal>
        </div>
        <div className="lf-rates-grid-hdr">
          <span className="cat-num">PRODUCT</span>
          <span className="cat-num">PRICE</span>
          <span className="cat-num">YOU EARN</span>
          <span className="cat-num" />
        </div>
        {RATES.map((r, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.04}>
            <div className="lf-rate-row">
              <span className="lf-rate-tier">{r.tier}</span>
              <span className="lf-rate-price">{r.price}</span>
              <span className="lf-rate-earn">{r.earn}</span>
              <span className="lf-rate-note">{r.note}</span>
            </div>
          </ClipReveal>
        ))}
        <ClipReveal direction="fade">
          <div className="lf-rates-footer">
            <div className="lf-rates-highlight">
              <span className="lf-rates-pct">20%</span>
              <span className="lf-rates-pct-lbl">commission on every sale · indefinitely</span>
            </div>
            <div className="lf-rates-meta">
              <div className="lf-rates-meta-row"><span>Cookie duration</span><strong>30 days</strong></div>
              <div className="lf-rates-meta-row"><span>Min. payout</span><strong>$50</strong></div>
              <div className="lf-rates-meta-row"><span>Payment methods</span><strong>Wise · USDT</strong></div>
            </div>
          </div>
        </ClipReveal>
      </section>

      {/* ── HOW IT WORKS ─────────────────── */}
      <section className="lf-steps-section">
        <div className="lf-steps-eyebrow">
          <ClipReveal direction="left">
            <span className="cat-num">03 / HOW IT WORKS</span>
          </ClipReveal>
          <div className="lf-steps-line" />
        </div>
        {STEPS.map((s, i) => (
          <div key={i} className="lf-step-row">
            <div className="lf-step-num-col">
              <ClipReveal direction="up">
                <span className="lf-step-big-num">{s.num}</span>
              </ClipReveal>
            </div>
            <div className="lf-step-content">
              <ClipReveal direction="fade">
                <h3 className="lf-step-title">{s.title}</h3>
                <p className="lf-step-desc">{s.desc}</p>
              </ClipReveal>
            </div>
          </div>
        ))}
      </section>

      {/* ── STATS ─────────────────────────── */}
      <section className="lf-sv-section">
        <div className="container">
          <div className="lf-sv-grid">
            {[
              { value: 20,    suffix: '%', decimals: 0, label: 'COMMISSION RATE' },
              { value: 30,    suffix: '',  decimals: 0, label: 'DAY COOKIE WINDOW' },
              { value: 50,    suffix: '',  decimals: 0, label: 'MINIMUM PAYOUT ($)' },
              { value: 12400, suffix: '+', decimals: 0, label: 'ACTIVE APP USERS' },
            ].map((s, i) => (
              <ClipReveal key={i} direction="up" delay={i * 0.07}>
                <div className="lf-sv-item">
                  <div className="lf-sv-num">
                    <AnimatedCounter value={s.value} suffix={s.suffix} decimals={s.decimals} />
                  </div>
                  <div className="cat-num lf-sv-label">{s.label}</div>
                </div>
              </ClipReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHAT THEY PROMOTE ────────────── */}
      <section className="lf-product-section">
        <div className="lf-product-header">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>04 / WHAT YOU PROMOTE</span>
            <h2 className="lf-product-title">
              A free app<br />
              <em className="grad-text" style={{ fontStyle: 'normal' }}>worth sharing.</em>
            </h2>
          </ClipReveal>
          <ClipReveal direction="fade">
            <p className="lf-product-sub">
              The free tier is genuinely valuable — 1,400+ courses, 111 podcasts, AI advisor.
              When users upgrade to Gems or Unlimited for premium features, you earn.
            </p>
          </ClipReveal>
        </div>
        <div className="lf-product-grid">
          {[
            { label: 'FREE TIER', desc: '1,400+ courses · 111 podcasts · AI advisor · P2P network · Offline mode', badge: 'FREE FOREVER' },
            { label: 'GEMS', desc: 'Premium credits for advanced AI queries, exclusive content unlocks, and priority features.', badge: 'FROM $9.99' },
            { label: 'UNLIMITED', desc: 'Full access. No limits. Every feature, every course, maximum AI advisor queries.', badge: 'FROM $59.99' },
          ].map((p, i) => (
            <ClipReveal key={i} direction="up" delay={i * 0.07}>
              <div className="lf-product-card">
                <div className="lf-product-card-hdr">
                  <span className="lf-product-label">{p.label}</span>
                  <span className="lf-product-badge">{p.badge}</span>
                </div>
                <p className="lf-product-desc">{p.desc}</p>
              </div>
            </ClipReveal>
          ))}
        </div>
      </section>

      {/* ── FAQ ──────────────────────────── */}
      <section className="lf-faq-section">
        <div className="lf-faq-header">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>05 / FAQ</span>
            <h2 className="lf-faq-title">Before you<br /><em className="grad-text" style={{ fontStyle: 'normal' }}>share.</em></h2>
          </ClipReveal>
        </div>
        {FAQ.map((item, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.04}>
            <div className="lf-faq-row">
              <p className="lf-faq-q">{item.q}</p>
              <p className="lf-faq-a">{item.a}</p>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── FINAL CTA ────────────────────── */}
      <section className="lf-fcta-section">
        <div className="container">
          <ClipReveal direction="fade">
            <div className="lf-fcta-label">
              <span className="cat-num">MARCUS VANCE AFFILIATE — 2026</span>
              <div className="lf-fcta-rule" />
            </div>
          </ClipReveal>
          <AnimatedText
            html={`Share once.<br><em class="grad-text" style="font-style:normal">Earn forever.</em>`}
            as="h2"
            className="lf-fcta-title"
            by="chars"
            stagger={0.016}
            triggerStart="top 88%"
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p className="lf-fcta-sub">
              Download the app, get your affiliate link in 2 minutes, and start earning 20%
              on every sale you refer. No investment, no cap, no approval.
            </p>
            <div className="lf-fcta-actions">
              <DownloadButtons size="lg" />
            </div>
            <p className="cat-num" style={{ marginTop: 32, display: 'block', opacity: .35 }}>
              Free to join · 20% commission · Paid via Wise or USDT
            </p>
          </ClipReveal>
        </div>
      </section>

      <style>{`
        .lf-hero {
          min-height: 90vh; display: flex; align-items: center;
          padding: calc(var(--nav-h,80px) + 80px) 0 100px;
          position: relative; overflow: hidden; border-bottom: 1px solid var(--border);
        }
        .lf-hero-bg {
          position: absolute; inset: 0; pointer-events: none;
          background:
            radial-gradient(ellipse 65% 55% at 28% 60%, rgba(196,150,58,.08) 0%, transparent 60%),
            radial-gradient(ellipse 50% 65% at 90% 22%, rgba(196,150,58,.04) 0%, transparent 55%);
        }
        .lf-hero-grid {
          position: absolute; inset: 0; pointer-events: none; opacity: .033;
          background-image: linear-gradient(var(--border2,rgba(255,255,255,.12)) 1px, transparent 1px),
                            linear-gradient(90deg, var(--border2,rgba(255,255,255,.12)) 1px, transparent 1px);
          background-size: 80px 80px;
          mask-image: radial-gradient(ellipse 55% 60% at 28% 60%, black 0%, transparent 80%);
          -webkit-mask-image: radial-gradient(ellipse 55% 60% at 28% 60%, black 0%, transparent 80%);
        }
        .lf-hero-inner { position: relative; z-index: 1; max-width: 860px; }
        .lf-hero-badge {
          display: inline-flex; align-items: center; gap: 10px;
          background: rgba(196,150,58,.06); border: 1px solid rgba(196,150,58,.18);
          border-radius: 100px; padding: 6px 16px; margin-bottom: 44px; width: fit-content;
        }
        .lf-live-dot {
          width: 7px; height: 7px; border-radius: 50%; background: #3fb950; flex-shrink: 0;
          animation: lf-pulse 2s ease-in-out infinite; box-shadow: 0 0 6px rgba(63,185,80,.4);
        }
        @keyframes lf-pulse { 0%,100%{opacity:1}50%{opacity:.3} }
        .lf-hero-h1 {
          font-family: var(--H); font-size: clamp(52px,10vw,136px);
          font-weight: 900; letter-spacing: -0.055em; line-height: 0.88; margin-bottom: 36px;
        }
        .lf-hero-sub { font-size: 17px; color: var(--muted); line-height: 1.85; max-width: 560px; margin-bottom: 40px; }
        .lf-hero-actions { display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 20px; }
        .lf-hero-trust { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 8px; }
        .lf-trust-chip { display: inline-flex; align-items: center; gap: 6px; font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--fg2); text-transform: uppercase; }
        .lf-trust-check { color: var(--gold2); font-size: 12px; font-weight: 700; }

        .lf-mq-wrap { overflow: hidden; border-bottom: 1px solid var(--border); background: rgba(196,150,58,.018); padding: 14px 0; }
        .lf-mq-inner { display: flex; white-space: nowrap; animation: lf-mq 36s linear infinite; will-change: transform; }
        @keyframes lf-mq { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        .lf-mq-item { display: inline-block; padding: 0 28px; font-family: var(--MONO); font-size: 9px; font-weight: 600; letter-spacing: .14em; color: var(--muted); text-transform: uppercase; }
        .lf-mq-dot { color: var(--gold2); opacity: .5; }

        .lf-rates-section { border-top: 1px solid var(--border); background: var(--bg1); }
        .lf-rates-header { padding: 72px var(--page-px,48px) 48px; border-bottom: 1px solid var(--border); }
        .lf-rates-title { font-family: var(--H); font-size: clamp(36px,5vw,68px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; margin-top: 12px; }
        .lf-rates-grid-hdr { display: grid; grid-template-columns: 1fr 120px 120px 80px; gap: 24px; padding: 16px var(--page-px,48px); background: var(--bg); border-bottom: 1px solid var(--border); }
        .lf-rate-row { display: grid; grid-template-columns: 1fr 120px 120px 80px; gap: 24px; align-items: center; padding: 24px var(--page-px,48px); border-bottom: 1px solid var(--border); transition: background .25s; }
        .lf-rate-row:hover { background: var(--glass); }
        .lf-rate-tier { font-family: var(--H); font-size: 15px; font-weight: 700; letter-spacing: -.02em; }
        .lf-rate-price { font-family: var(--MONO); font-size: 14px; color: var(--muted); }
        .lf-rate-earn { font-family: var(--H); font-size: 18px; font-weight: 800; letter-spacing: -.03em; color: var(--gold2); }
        .lf-rate-note { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; }
        .lf-rates-footer { display: flex; align-items: center; gap: 48px; padding: 40px var(--page-px,48px); flex-wrap: wrap; }
        .lf-rates-highlight { display: flex; align-items: baseline; gap: 12px; }
        .lf-rates-pct { font-family: var(--H); font-size: clamp(48px,6vw,80px); font-weight: 900; letter-spacing: -.04em; background: linear-gradient(135deg,var(--gold),var(--gold2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .lf-rates-pct-lbl { font-size: 13px; color: var(--muted); max-width: 160px; line-height: 1.5; }
        .lf-rates-meta { display: flex; flex-direction: column; gap: 12px; }
        .lf-rates-meta-row { display: flex; gap: 24px; font-size: 13px; color: var(--muted); }
        .lf-rates-meta-row strong { color: var(--fg); font-weight: 700; }

        .lf-steps-section { border-top: 1px solid var(--border); }
        .lf-steps-eyebrow { display: flex; align-items: center; gap: 24px; padding: 40px var(--page-px,48px); border-bottom: 1px solid var(--border); }
        .lf-steps-line { flex: 1; height: 1px; background: var(--border); }
        .lf-step-row { display: grid; grid-template-columns: 160px 1fr; border-bottom: 1px solid var(--border); min-height: 180px; }
        .lf-step-num-col { border-right: 1px solid var(--border); display: flex; align-items: center; justify-content: center; padding: 40px 24px; }
        .lf-step-big-num { font-family: var(--MONO); font-size: clamp(48px,7vw,100px); font-weight: 400; color: var(--border2); letter-spacing: -.04em; line-height: 1; }
        .lf-step-content { padding: 40px var(--page-px,48px); display: flex; flex-direction: column; justify-content: center; gap: 10px; }
        .lf-step-title { font-family: var(--H); font-size: clamp(20px,2.5vw,32px); font-weight: 800; letter-spacing: -.035em; }
        .lf-step-desc { font-size: 14px; color: var(--muted); line-height: 1.8; max-width: 520px; }

        .lf-sv-section { padding: 72px 0; border-top: 1px solid var(--border); background: var(--bg1); }
        .lf-sv-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 1px; border: 1px solid var(--border); border-radius: 16px; overflow: hidden; background: var(--border); }
        .lf-sv-item { background: var(--bg1); padding: 36px 32px; display: flex; flex-direction: column; gap: 10px; }
        .lf-sv-num { font-family: var(--H); font-size: clamp(36px,4.5vw,60px); font-weight: 900; letter-spacing: -.04em; line-height: 1; background: linear-gradient(135deg,var(--gold),var(--gold2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .lf-sv-label { opacity: .6; }

        .lf-product-section { border-top: 1px solid var(--border); }
        .lf-product-header { padding: 72px var(--page-px,48px) 48px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: flex-end; gap: 40px; flex-wrap: wrap; }
        .lf-product-title { font-family: var(--H); font-size: clamp(36px,5vw,68px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; margin-top: 12px; }
        .lf-product-sub { font-size: 14px; color: var(--muted); line-height: 1.75; max-width: 400px; }
        .lf-product-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 1px; background: var(--border); border-top: 1px solid var(--border); }
        .lf-product-card { background: var(--bg1); padding: 48px 40px; display: flex; flex-direction: column; gap: 20px; transition: background .25s; }
        .lf-product-card:hover { background: var(--bg); }
        .lf-product-card-hdr { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
        .lf-product-label { font-family: var(--H); font-size: 16px; font-weight: 800; letter-spacing: -.02em; }
        .lf-product-badge { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--gold2); background: rgba(196,150,58,.08); border: 1px solid rgba(196,150,58,.2); padding: 4px 12px; border-radius: 100px; text-transform: uppercase; }
        .lf-product-desc { font-size: 13px; color: var(--muted); line-height: 1.7; }

        .lf-faq-section { border-top: 1px solid var(--border); }
        .lf-faq-header { padding: 72px var(--page-px,48px) 48px; border-bottom: 1px solid var(--border); }
        .lf-faq-title { font-family: var(--H); font-size: clamp(36px,5vw,68px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; margin-top: 12px; }
        .lf-faq-row { display: grid; grid-template-columns: 1fr 1.2fr; gap: 48px; align-items: start; padding: 36px var(--page-px,48px); border-bottom: 1px solid var(--border); transition: background .25s; }
        .lf-faq-row:hover { background: var(--glass); }
        .lf-faq-q { font-family: var(--H); font-size: clamp(16px,1.6vw,22px); font-weight: 800; letter-spacing: -.025em; }
        .lf-faq-a { font-size: 14px; color: var(--muted); line-height: 1.8; }

        .lf-fcta-section { padding: 160px 0; border-top: 1px solid var(--border); }
        .lf-fcta-label { display: flex; align-items: center; gap: 24px; margin-bottom: 48px; }
        .lf-fcta-rule { flex: 1; height: 1px; background: var(--border); }
        .lf-fcta-title { font-family: var(--H); font-size: clamp(56px,11vw,160px); font-weight: 900; letter-spacing: -.055em; line-height: .88; margin-bottom: 48px; }
        .lf-fcta-sub { font-size: 17px; color: var(--muted); line-height: 1.8; max-width: 500px; margin-bottom: 32px; }
        .lf-fcta-actions { display: flex; gap: 14px; flex-wrap: wrap; }

        @media (max-width: 900px) {
          .lf-sv-grid { grid-template-columns: repeat(2,1fr); }
          .lf-product-grid { grid-template-columns: 1fr; }
          .lf-faq-row { grid-template-columns: 1fr; gap: 12px; }
          .lf-rates-grid-hdr { grid-template-columns: 1fr 100px 100px; }
          .lf-rates-grid-hdr > :last-child { display: none; }
          .lf-rate-row { grid-template-columns: 1fr 100px 100px; }
          .lf-rate-note { display: none; }
          .lf-step-row { grid-template-columns: 80px 1fr; }
        }
        @media (max-width: 640px) {
          .lf-rates-grid-hdr { grid-template-columns: 1fr 80px; }
          .lf-rates-grid-hdr > :nth-child(2) { display: none; }
          .lf-rate-row { grid-template-columns: 1fr 80px; }
          .lf-rate-price { display: none; }
          .lf-step-row { grid-template-columns: 1fr; }
          .lf-step-num-col { display: none; }
          .lf-fcta-section { padding: 100px 0; }
          .lf-fcta-title { font-size: clamp(40px,14vw,80px); margin-bottom: 32px; }
          .lf-rates-footer { flex-direction: column; gap: 28px; }
        }
      `}</style>
    </>
  )
}

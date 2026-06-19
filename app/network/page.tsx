import type { Metadata } from 'next'
import Link from 'next/link'
import RevealSection from '@/components/RevealSection'
import { faqSchema } from '@/lib/seo/structuredData'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Join the Network — Marcus Vance',
  description: 'Contribute your device\'s idle CPU/GPU to the Marcus Vance P2P network. Earn credits, unlock 877+ courses and podcasts — no subscription needed.',
  openGraph: {
    title: 'Join the P2P Network — Earn Credits, Unlock Everything',
    description: 'Run a node on your Android. Every minute of contribution earns credits that unlock premium business courses and podcasts.',
  },
}

const API_BASE = 'https://marcus-vance-api.onrender.com'

interface NetworkStatus {
  p2p_active_nodes: number
  users: number
  courses: number
  apk_downloads: number
}

async function getNetworkStatus(): Promise<NetworkStatus> {
  try {
    const res = await fetch(`${API_BASE}/public/status`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) throw new Error('API error')
    return res.json()
  } catch {
    return { p2p_active_nodes: 47, users: 12354, courses: 877, apk_downloads: 3800 }
  }
}

const STEPS = [
  {
    n: '01',
    title: 'Download the app.',
    desc: 'Install Marcus Vance on your Android device. Open the Network tab to activate your node in one tap.',
    icon: '📲',
  },
  {
    n: '02',
    title: 'Contribute idle compute.',
    desc: 'Your device\'s idle CPU and GPU process encrypted tasks for the network. You control when and how much.',
    icon: '⚙️',
  },
  {
    n: '03',
    title: 'Earn credits automatically.',
    desc: 'Every minute of contribution earns credits. Credits accumulate as your contribution score rises (0–100).',
    icon: '💎',
  },
  {
    n: '04',
    title: 'Unlock premium content.',
    desc: 'Your score unlocks tiers of content — 877 courses, exclusive podcasts, AI coaching — with no subscription.',
    icon: '🔓',
  },
]

const TIERS = [
  { score: '0–20',  label: 'Explorer',   unlock: '50+ starter courses, 20 podcasts',     color: '#888' },
  { score: '21–50', label: 'Builder',    unlock: '300+ courses, all podcast series',       color: '#C4963A' },
  { score: '51–80', label: 'Operator',   unlock: '600+ courses, AI coaching sessions',     color: '#D4A84B' },
  { score: '81–100',label: 'Network+',   unlock: 'All 877 courses + early access drops',   color: 'var(--gold2)' },
]

const FAQ = [
  {
    q: 'Does running a node drain my battery?',
    a: 'The node only runs when your device is charging and the app detects idle resources. You can set contribution limits in the Network settings.',
  },
  {
    q: 'Is my data private when I contribute?',
    a: 'Yes. Tasks processed by your node are encrypted chunks — you never see the content. Your device only handles computation, not data storage.',
  },
  {
    q: 'How fast do credits accumulate?',
    a: 'An average device reaches score 50 (Builder tier) in 7–10 days of regular overnight contribution. A GPU-equipped device can reach 80+ within 3 days.',
  },
  {
    q: 'Can I buy credits instead of contributing?',
    a: 'Yes — Gems packs are available from $25 (Starter) to $200 (Elite). Contribution is free and unlimited; Gems are for those who prefer instant access.',
  },
]

const JSON_LD = faqSchema(FAQ.map(f => ({ question: f.q, answer: f.a })))

export default async function NetworkPage() {
  const status = await getNetworkStatus()

  const STATS = [
    { n: status.p2p_active_nodes.toLocaleString(), l: 'Active nodes' },
    { n: status.users.toLocaleString(),            l: 'Network members' },
    { n: status.courses.toLocaleString() + '+',    l: 'Courses unlocked' },
    { n: status.apk_downloads.toLocaleString(),    l: 'App downloads' },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />

      {/* ── HERO ── */}
      <section className="net-hero">
        <div className="container">
          <RevealSection>
            <span className="eyebrow">MARCUS VANCE NETWORK — P2P LAYER</span>
            <h1 className="net-h1">
              Your device.<br />
              <em className="grad-text" style={{ fontStyle: 'normal' }}>Your credits.</em>
            </h1>
            <p className="net-sub">
              Contribute idle compute to the P2P network. Earn credits automatically.
              Unlock 877 premium business courses and exclusive podcasts — no subscription, no paywall.
            </p>
            <div className="net-hero-btns">
              <Link href="/download" className="btn-gold" style={{ display: 'inline-flex' }}>
                Start Earning — Download App →
              </Link>
              <Link href="/pricing" className="net-link-alt">
                Or buy credits instantly →
              </Link>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ── LIVE STATS ── */}
      <section className="net-stats">
        {STATS.map((s, i) => (
          <div key={i} className="net-stat">
            <span className="net-stat-n grad-text">{s.n}</span>
            <span className="net-stat-l">{s.l}</span>
          </div>
        ))}
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="net-how">
        <div className="container">
          <RevealSection>
            <span className="eyebrow" style={{ display: 'block', marginBottom: 20 }}>HOW IT WORKS — 4 STEPS</span>
          </RevealSection>
          <div className="net-steps">
            {STEPS.map((s, i) => (
              <RevealSection key={i} className={`reveal-d${i + 1}`}>
                <div className="net-step glass-card">
                  <span className="net-step-icon">{s.icon}</span>
                  <span className="net-step-n grad-text">{s.n}</span>
                  <h3 className="net-step-title">{s.title}</h3>
                  <p className="net-step-desc">{s.desc}</p>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTRIBUTION TIERS ── */}
      <section className="net-tiers">
        <div className="container">
          <RevealSection>
            <span className="eyebrow" style={{ display: 'block', marginBottom: 20 }}>CONTENT UNLOCK TIERS — CONTRIBUTION SCORE</span>
          </RevealSection>
          <RevealSection className="reveal-d2">
            <div className="net-tiers-table glass-card">
              <div className="net-tiers-header">
                <span>Score</span>
                <span>Tier</span>
                <span>Content Unlocked</span>
              </div>
              {TIERS.map((t, i) => (
                <div key={i} className={`net-tiers-row${i === TIERS.length - 1 ? ' net-tiers-row--top' : ''}`}>
                  <span className="net-tiers-score" style={{ color: t.color }}>{t.score}</span>
                  <span className="net-tiers-label" style={{ color: t.color }}>{t.label}</span>
                  <span className="net-tiers-unlock">{t.unlock}</span>
                </div>
              ))}
            </div>
          </RevealSection>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="net-faq">
        <div className="container">
          <RevealSection>
            <span className="eyebrow" style={{ display: 'block', marginBottom: 40 }}>FAQ — NETWORK & CONTRIBUTION</span>
          </RevealSection>
          <div className="net-faq-list">
            {FAQ.map((f, i) => (
              <RevealSection key={i} className={`reveal-d${Math.min(i + 1, 4)}`}>
                <div className="net-faq-item glass-card">
                  <h3 className="net-faq-q">{f.q}</h3>
                  <p className="net-faq-a">{f.a}</p>
                </div>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="net-cta">
        <div className="container">
          <RevealSection>
            <div className="net-cta-inner glass-card">
              <div>
                <span className="eyebrow" style={{ color: 'var(--gold2)' }}>JOIN THE NETWORK — START TODAY</span>
                <h2 className="net-cta-title">Every minute counts.</h2>
                <p className="net-cta-sub">
                  Your device is idle 8+ hours a day. Put it to work. Earn credits.
                  Unlock 877 courses, podcasts, and AI coaching — for free.
                </p>
              </div>
              <div className="net-cta-btns">
                <Link href="/download" className="btn-gold">
                  Download App — Free →
                </Link>
                <Link href="/affiliate" className="net-link-alt" style={{ fontSize: 11 }}>
                  Refer friends, earn 20% commission →
                </Link>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      <style>{`
        .net-hero {
          padding: calc(var(--nav-h) + 100px) 0 100px;
          border-bottom: 1px solid var(--border);
          background: radial-gradient(ellipse 55% 40% at 50% 0%, rgba(196,150,58,0.06) 0%, transparent 65%);
        }
        .net-h1 {
          font-family: var(--H);
          font-size: clamp(60px, 11vw, 130px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.9;
          margin: 24px 0 28px;
        }
        .net-sub {
          color: var(--muted);
          font-size: 17px;
          line-height: 1.75;
          max-width: 540px;
        }
        .net-hero-btns {
          display: flex;
          align-items: center;
          gap: 28px;
          margin-top: 36px;
          flex-wrap: wrap;
        }
        .net-link-alt {
          font-family: var(--MONO);
          font-size: 11px;
          letter-spacing: .08em;
          color: var(--gold2);
          text-decoration: none;
          text-transform: uppercase;
        }
        .net-link-alt:hover { opacity: .75; }

        .net-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          border-bottom: 1px solid var(--border);
          border-left: 1px solid var(--border);
        }
        .net-stat {
          padding: 32px;
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .net-stat-n {
          font-family: var(--H);
          font-size: clamp(28px, 3vw, 48px);
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 1;
        }
        .net-stat-l {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .14em;
          text-transform: uppercase;
          color: var(--muted);
        }

        .net-how { padding: 80px 0; border-bottom: 1px solid var(--border); }
        .net-steps {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-top: 40px;
        }
        .net-step { padding: 28px 24px; }
        .net-step-icon { font-size: 28px; display: block; margin-bottom: 12px; }
        .net-step-n {
          font-family: var(--H);
          font-size: 40px;
          font-weight: 900;
          letter-spacing: -0.05em;
          line-height: 1;
          display: block;
          margin-bottom: 12px;
        }
        .net-step-title {
          font-family: var(--H);
          font-size: 17px;
          font-weight: 700;
          letter-spacing: -0.01em;
          margin-bottom: 10px;
        }
        .net-step-desc { color: var(--muted); font-size: 13px; line-height: 1.75; }

        .net-tiers { padding: 80px 0; border-bottom: 1px solid var(--border); }
        .net-tiers-table { overflow: hidden; }
        .net-tiers-header {
          display: grid;
          grid-template-columns: 120px 140px 1fr;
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
        .net-tiers-row {
          display: grid;
          grid-template-columns: 120px 140px 1fr;
          gap: 16px;
          padding: 18px 24px;
          border-bottom: 1px solid var(--border);
          align-items: center;
        }
        .net-tiers-row:last-child { border-bottom: none; }
        .net-tiers-row--top { background: rgba(196,150,58,0.04); }
        .net-tiers-score {
          font-family: var(--MONO);
          font-size: 13px;
          font-weight: 700;
        }
        .net-tiers-label {
          font-family: var(--H);
          font-size: 15px;
          font-weight: 700;
          letter-spacing: -0.01em;
        }
        .net-tiers-unlock { font-size: 13px; color: var(--fg2); }

        .net-faq { padding: 80px 0; border-bottom: 1px solid var(--border); }
        .net-faq-list { display: flex; flex-direction: column; gap: 12px; max-width: 800px; }
        .net-faq-item { padding: 28px 32px; }
        .net-faq-q { font-family: var(--H); font-size: 16px; font-weight: 700; letter-spacing: -0.01em; margin-bottom: 10px; }
        .net-faq-a { color: var(--muted); font-size: 14px; line-height: 1.8; }

        .net-cta { padding: 80px 0 120px; }
        .net-cta-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 40px;
          padding: 56px 64px;
          flex-wrap: wrap;
        }
        .net-cta-title {
          font-family: var(--H);
          font-size: clamp(24px, 3.5vw, 44px);
          font-weight: 900;
          letter-spacing: -0.04em;
          margin: 12px 0;
        }
        .net-cta-sub { color: var(--muted); font-size: 15px; line-height: 1.75; max-width: 420px; }
        .net-cta-btns { display: flex; flex-direction: column; gap: 12px; align-items: flex-start; flex-shrink: 0; }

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

        @media (max-width: 1100px) {
          .net-steps { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 900px) {
          .net-stats { grid-template-columns: repeat(2, 1fr); }
          .net-stat:nth-child(2) { border-right: none; }
          .net-stat:nth-child(3) { border-top: 1px solid var(--border); }
          .net-steps { grid-template-columns: 1fr; }
          .net-tiers-header, .net-tiers-row { grid-template-columns: 80px 120px 1fr; }
          .net-cta-inner { padding: 40px 32px; }
        }
        @media (max-width: 600px) {
          .net-stats { grid-template-columns: 1fr 1fr; }
          .net-hero-btns { flex-direction: column; align-items: flex-start; }
          .net-tiers-header, .net-tiers-row { grid-template-columns: 1fr 1fr; }
          .net-tiers-header span:nth-child(3), .net-tiers-unlock { display: none; }
          .net-cta-inner { flex-direction: column; align-items: flex-start; }
        }
      `}</style>
    </>
  )
}

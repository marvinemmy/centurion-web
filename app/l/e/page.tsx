import type { Metadata } from 'next'
import Link from 'next/link'
import ClipReveal from '@/components/ClipReveal'
import AnimatedText from '@/components/AnimatedText'
import AnimatedCounter from '@/components/AnimatedCounter'
import DownloadButtons from '@/components/DownloadButtons'

export const revalidate = 3600

export const metadata: Metadata = {
  title: '111 Exclusive Podcasts. Zero Subscription. — Marcus Vance',
  description:
    'Raw, unfiltered business intelligence. 111 exclusive podcast episodes across 25 series — included free in the Marcus Vance app. No Spotify, no paywall.',
  robots: { index: true, follow: true },
}

const SERIES = [
  { num: '001', label: 'THE OPERATOR FILES', desc: 'Unfiltered conversations with 7-figure operators', eps: '18 eps' },
  { num: '002', label: 'FUNNEL DEBRIEF', desc: 'Live breakdown of real funnels that generated revenue', eps: '14 eps' },
  { num: '003', label: 'MINDSET FIELD NOTES', desc: 'The mental models that run high-performance operators', eps: '22 eps' },
  { num: '004', label: 'AI DISPATCHES', desc: 'Weekly intelligence on AI tools, agents, and infrastructure', eps: '19 eps' },
  { num: '005', label: 'P2P NETWORK SESSIONS', desc: 'Live recordings from the Marcus Vance operator network', eps: '12 eps' },
]

const EPISODES = [
  { num: 'EP.01', title: 'The $0 to $40k/month funnel breakdown', series: 'FUNNEL DEBRIEF', duration: '1h 12min' },
  { num: 'EP.02', title: 'Why your mindset is your revenue ceiling', series: 'MINDSET FIELD NOTES', duration: '58min' },
  { num: 'EP.03', title: '30 AI agents running one business — live walkthrough', series: 'AI DISPATCHES', duration: '1h 34min' },
  { num: 'EP.04', title: 'Jordan M.: How I quit my job in 90 days', series: 'THE OPERATOR FILES', duration: '1h 08min' },
  { num: 'EP.05', title: 'P2P credits: earn while you sleep', series: 'P2P NETWORK SESSIONS', duration: '44min' },
]

const FAQ = [
  { q: 'Is it really free?', a: 'Yes. 111 episodes, 25 series, all free. No Spotify Premium, no subscription. Download the app and hit play.' },
  { q: 'Can I download episodes offline?', a: 'Yes. All episodes download in the app. On a flight, in a dead zone — the content is always available.' },
  { q: 'How often is new content added?', a: 'New episodes drop weekly. The library compounds over time — every new episode is permanently accessible.' },
  { q: 'What if I only want the podcasts?', a: 'The podcasts are free in the app. But once you\'re inside, the 1,400+ courses and AI advisor are right there. Most users don\'t stay in just one section.' },
]

const MQ = ['111 EPISODES','25 SERIES','FREE DOWNLOAD','OFFLINE ACCESS','AI ADVISOR','P2P NETWORK','1,400+ COURSES','ANDROID APK','NO SUBSCRIPTION','MARCUS VANCE']

export default function LandingEPage() {
  return (
    <>
      {/* ── HERO ─────────────────────────── */}
      <section className="le-hero">
        <div className="le-hero-bg" />
        <div className="le-hero-grid" aria-hidden />
        <div className="container le-hero-inner">
          <ClipReveal direction="fade">
            <div className="le-hero-badge">
              <span className="le-live-dot" />
              <span className="cat-num">111 EPISODES · 25 SERIES · NEW DROPS WEEKLY</span>
            </div>
          </ClipReveal>
          <AnimatedText
            html={`Business<br>intelligence,<br><em class="grad-text" style="font-style:normal">unfiltered.</em>`}
            as="h1"
            className="le-hero-h1"
            by="words"
            stagger={0.07}
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p className="le-hero-sub">
              111 exclusive podcast episodes. 25 series. Raw operator breakdowns, live funnel autopsies,
              AI dispatches — all free in the app. No Spotify. No paywall. No subscription.
            </p>
            <div className="le-hero-actions">
              <DownloadButtons size="lg" />
              <Link href="/download" className="btn-outline" style={{ fontSize: 14 }}>See all episodes →</Link>
            </div>
            <div className="le-hero-trust">
              {['Free download', 'Offline access', '111 episodes', 'No subscription'].map((item, i) => (
                <span key={i} className="le-trust-chip"><span className="le-trust-check">✓</span>{item}</span>
              ))}
            </div>
          </ClipReveal>
        </div>
      </section>

      {/* ── MARQUEE ──────────────────────── */}
      <div className="le-mq-wrap">
        <div className="le-mq-inner">
          {[...MQ, ...MQ].map((t, i) => (
            <span key={i} className="le-mq-item">{t}<span className="le-mq-dot"> ·</span></span>
          ))}
        </div>
      </div>

      {/* ── STATS ─────────────────────────── */}
      <section className="le-sv-section">
        <div className="container">
          <div className="le-sv-grid">
            {[
              { value: 111,  suffix: '',   decimals: 0, label: 'EXCLUSIVE EPISODES' },
              { value: 25,   suffix: '',   decimals: 0, label: 'PODCAST SERIES' },
              { value: 1400, suffix: '+',  decimals: 0, label: 'BONUS COURSES' },
              { value: 0,    suffix: '',   decimals: 0, label: 'SUBSCRIPTION COST' },
            ].map((s, i) => (
              <ClipReveal key={i} direction="up" delay={i * 0.07}>
                <div className="le-sv-item">
                  <div className="le-sv-num">
                    <AnimatedCounter value={s.value} suffix={s.suffix} decimals={s.decimals} />
                  </div>
                  <div className="cat-num le-sv-label">{s.label}</div>
                </div>
              </ClipReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── SERIES ───────────────────────── */}
      <section className="le-series-section">
        <div className="le-series-eyebrow">
          <ClipReveal direction="left">
            <span className="cat-num">02 / SERIES LIBRARY</span>
          </ClipReveal>
          <div className="le-series-rule" />
          <ClipReveal direction="fade" delay={0.1}>
            <p className="le-series-sub">25 series · updated weekly</p>
          </ClipReveal>
        </div>
        {SERIES.map((s, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.04}>
            <div className="le-series-row">
              <span className="le-series-num">{s.num}</span>
              <div className="le-series-main">
                <h3 className="le-series-label">{s.label}</h3>
                <p className="le-series-desc">{s.desc}</p>
              </div>
              <span className="le-series-eps">{s.eps}</span>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── FEATURED EPISODES ────────────── */}
      <section className="le-eps-section">
        <div className="le-eps-eyebrow">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>03 / FEATURED EPISODES</span>
            <h2 className="le-eps-title">
              Start here.<br />
              <em className="grad-text" style={{ fontStyle: 'normal' }}>Right now.</em>
            </h2>
          </ClipReveal>
        </div>
        {EPISODES.map((ep, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.04}>
            <div className="le-ep-row">
              <span className="le-ep-num">{ep.num}</span>
              <div className="le-ep-info">
                <p className="le-ep-title">{ep.title}</p>
                <span className="le-ep-series">{ep.series}</span>
              </div>
              <span className="le-ep-dur">{ep.duration}</span>
              <div className="le-ep-play">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M3 2l8 5-8 5V2z"/></svg>
              </div>
            </div>
          </ClipReveal>
        ))}
        <ClipReveal direction="fade">
          <div className="le-eps-cta">
            <p className="le-eps-cta-txt">All 111 episodes available free in the app.</p>
            <DownloadButtons size="sm" />
          </div>
        </ClipReveal>
      </section>

      {/* ── WHAT ELSE ───────────────────── */}
      <section className="le-more-section">
        <div className="container">
          <ClipReveal direction="fade">
            <div className="le-more-header">
              <span className="cat-num" style={{ display: 'block', marginBottom: 16 }}>04 / INSIDE THE APP</span>
              <h2 className="le-more-title">Podcasts are just<br /><em className="grad-text" style={{ fontStyle: 'normal' }}>the beginning.</em></h2>
            </div>
          </ClipReveal>
          <div className="le-more-grid">
            {[
              { icon: '◈', title: '1,400+ Courses', desc: 'Every discipline. Every format. All free.' },
              { icon: '◎', title: 'AI Advisor (ELISE)', desc: '18 agents trained on the full Marcus Vance knowledge base.' },
              { icon: '◉', title: 'P2P Network', desc: 'Earn credits while the app runs. Redeem for Gems.' },
              { icon: '◐', title: 'Offline Mode', desc: 'Download everything. No signal required.' },
            ].map((item, i) => (
              <ClipReveal key={i} direction="up" delay={i * 0.06}>
                <div className="le-more-card">
                  <span className="le-more-icon">{item.icon}</span>
                  <h3 className="le-more-ctitle">{item.title}</h3>
                  <p className="le-more-cdesc">{item.desc}</p>
                </div>
              </ClipReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────── */}
      <section className="le-faq-section">
        <div className="le-faq-header">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>05 / FAQ</span>
            <h2 className="le-faq-title">Before you<br /><em className="grad-text" style={{ fontStyle: 'normal' }}>hit play.</em></h2>
          </ClipReveal>
        </div>
        {FAQ.map((item, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.04}>
            <div className="le-faq-row">
              <p className="le-faq-q">{item.q}</p>
              <p className="le-faq-a">{item.a}</p>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── FINAL CTA ────────────────────── */}
      <section className="le-fcta-section">
        <div className="container">
          <ClipReveal direction="fade">
            <div className="le-fcta-label">
              <span className="cat-num">MARCUS VANCE — 2026</span>
              <div className="le-fcta-rule" />
            </div>
          </ClipReveal>
          <AnimatedText
            html={`111 episodes.<br><em class="grad-text" style="font-style:normal">Free.</em>`}
            as="h2"
            className="le-fcta-title"
            by="chars"
            stagger={0.016}
            triggerStart="top 88%"
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p className="le-fcta-sub">
              Download the app. Access all 111 episodes, 25 series, 1,400+ courses,
              AI advisor, and P2P network — all free, all in one APK.
            </p>
            <div className="le-fcta-actions">
              <DownloadButtons size="lg" />
            </div>
            <p className="cat-num" style={{ marginTop: 32, display: 'block', opacity: .35 }}>
              Free · Android APK · No card needed
            </p>
          </ClipReveal>
        </div>
      </section>

      <style>{`
        .le-hero {
          min-height: 90vh; display: flex; align-items: center;
          padding: calc(var(--nav-h,80px) + 80px) 0 100px;
          position: relative; overflow: hidden; border-bottom: 1px solid var(--border);
        }
        .le-hero-bg {
          position: absolute; inset: 0; pointer-events: none;
          background:
            radial-gradient(ellipse 70% 60% at 20% 55%, rgba(196,150,58,.07) 0%, transparent 60%),
            radial-gradient(ellipse 50% 70% at 92% 18%, rgba(196,150,58,.04) 0%, transparent 55%);
        }
        .le-hero-grid {
          position: absolute; inset: 0; pointer-events: none; opacity: .033;
          background-image: linear-gradient(var(--border2,rgba(255,255,255,.12)) 1px, transparent 1px),
                            linear-gradient(90deg, var(--border2,rgba(255,255,255,.12)) 1px, transparent 1px);
          background-size: 84px 84px;
          mask-image: radial-gradient(ellipse 50% 60% at 20% 55%, black 0%, transparent 80%);
          -webkit-mask-image: radial-gradient(ellipse 50% 60% at 20% 55%, black 0%, transparent 80%);
        }
        .le-hero-inner { position: relative; z-index: 1; max-width: 860px; }
        .le-hero-badge {
          display: inline-flex; align-items: center; gap: 10px;
          background: rgba(196,150,58,.06); border: 1px solid rgba(196,150,58,.18);
          border-radius: 100px; padding: 6px 16px; margin-bottom: 44px; width: fit-content;
        }
        .le-live-dot {
          width: 7px; height: 7px; border-radius: 50%; background: #3fb950; flex-shrink: 0;
          animation: le-pulse 2s ease-in-out infinite; box-shadow: 0 0 6px rgba(63,185,80,.4);
        }
        @keyframes le-pulse { 0%,100%{opacity:1}50%{opacity:.3} }
        .le-hero-h1 {
          font-family: var(--H); font-size: clamp(56px,10vw,136px);
          font-weight: 900; letter-spacing: -0.055em; line-height: 0.88; margin-bottom: 36px;
        }
        .le-hero-sub { font-size: 17px; color: var(--muted); line-height: 1.85; max-width: 560px; margin-bottom: 40px; }
        .le-hero-actions { display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 20px; }
        .le-hero-trust { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 8px; }
        .le-trust-chip { display: inline-flex; align-items: center; gap: 6px; font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--fg2); text-transform: uppercase; }
        .le-trust-check { color: var(--gold2); font-size: 12px; font-weight: 700; }

        .le-mq-wrap { overflow: hidden; border-bottom: 1px solid var(--border); background: rgba(196,150,58,.018); padding: 14px 0; }
        .le-mq-inner { display: flex; white-space: nowrap; animation: le-mq 34s linear infinite; will-change: transform; }
        @keyframes le-mq { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        .le-mq-item { display: inline-block; padding: 0 28px; font-family: var(--MONO); font-size: 9px; font-weight: 600; letter-spacing: .14em; color: var(--muted); text-transform: uppercase; }
        .le-mq-dot { color: var(--gold2); opacity: .5; }

        .le-sv-section { padding: 72px 0; border-top: 1px solid var(--border); background: var(--bg1); }
        .le-sv-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 1px; border: 1px solid var(--border); border-radius: 16px; overflow: hidden; background: var(--border); }
        .le-sv-item { background: var(--bg1); padding: 36px 32px; display: flex; flex-direction: column; gap: 10px; }
        .le-sv-num { font-family: var(--H); font-size: clamp(36px,4.5vw,60px); font-weight: 900; letter-spacing: -.04em; line-height: 1; background: linear-gradient(135deg,var(--gold),var(--gold2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .le-sv-label { opacity: .6; }

        .le-series-section { border-top: 1px solid var(--border); }
        .le-series-eyebrow { display: flex; align-items: center; gap: 24px; padding: 40px var(--page-px,48px); border-bottom: 1px solid var(--border); }
        .le-series-rule { flex: 1; height: 1px; background: var(--border); }
        .le-series-sub { font-size: 12px; color: var(--muted); white-space: nowrap; }
        .le-series-row { display: grid; grid-template-columns: 80px 1fr auto; align-items: center; gap: 40px; padding: 28px var(--page-px,48px); border-bottom: 1px solid var(--border); transition: background .25s; }
        .le-series-row:hover { background: var(--glass); }
        .le-series-num { font-family: var(--MONO); font-size: clamp(28px,3.5vw,44px); font-weight: 400; color: var(--border2); letter-spacing: -.04em; line-height: 1; }
        .le-series-label { font-family: var(--H); font-size: clamp(16px,2vw,26px); font-weight: 800; letter-spacing: -.03em; margin-bottom: 5px; }
        .le-series-desc { font-size: 13px; color: var(--muted); line-height: 1.5; }
        .le-series-eps { font-family: var(--MONO); font-size: 10px; letter-spacing: .12em; color: var(--gold2); text-transform: uppercase; white-space: nowrap; }

        .le-eps-section { border-top: 1px solid var(--border); background: var(--bg1); }
        .le-eps-eyebrow { padding: 72px var(--page-px,48px) 48px; border-bottom: 1px solid var(--border); }
        .le-eps-title { font-family: var(--H); font-size: clamp(36px,5vw,68px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; margin-top: 12px; }
        .le-ep-row { display: grid; grid-template-columns: 80px 1fr auto 44px; align-items: center; gap: 28px; padding: 24px var(--page-px,48px); border-bottom: 1px solid var(--border); transition: background .25s; }
        .le-ep-row:hover { background: var(--glass); }
        .le-ep-num { font-family: var(--MONO); font-size: 11px; letter-spacing: .1em; color: var(--muted); }
        .le-ep-title { font-family: var(--H); font-size: clamp(14px,1.4vw,18px); font-weight: 700; letter-spacing: -.02em; margin-bottom: 4px; }
        .le-ep-series { font-family: var(--MONO); font-size: 9px; letter-spacing: .12em; color: var(--gold2); text-transform: uppercase; }
        .le-ep-dur { font-family: var(--MONO); font-size: 10px; color: var(--muted); white-space: nowrap; }
        .le-ep-play { width: 36px; height: 36px; border-radius: 50%; background: rgba(196,150,58,.08); border: 1px solid rgba(196,150,58,.2); display: flex; align-items: center; justify-content: center; color: var(--gold2); flex-shrink: 0; transition: background .2s; }
        .le-ep-row:hover .le-ep-play { background: rgba(196,150,58,.18); }
        .le-eps-cta { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 32px var(--page-px,48px); flex-wrap: wrap; border-top: 1px solid var(--border); }
        .le-eps-cta-txt { font-size: 14px; color: var(--muted); }

        .le-more-section { padding: 80px 0; border-top: 1px solid var(--border); }
        .le-more-header { max-width: 640px; margin-bottom: 56px; }
        .le-more-title { font-family: var(--H); font-size: clamp(36px,5vw,64px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; margin-top: 12px; }
        .le-more-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 1px; border: 1px solid var(--border); border-radius: 16px; overflow: hidden; background: var(--border); }
        .le-more-card { background: var(--bg1); padding: 40px 32px; display: flex; flex-direction: column; gap: 14px; transition: background .25s; }
        .le-more-card:hover { background: var(--bg); }
        .le-more-icon { font-size: 24px; color: var(--gold2); }
        .le-more-ctitle { font-family: var(--H); font-size: 18px; font-weight: 800; letter-spacing: -.025em; }
        .le-more-cdesc { font-size: 13px; color: var(--muted); line-height: 1.65; }

        .le-faq-section { border-top: 1px solid var(--border); }
        .le-faq-header { padding: 72px var(--page-px,48px) 48px; border-bottom: 1px solid var(--border); }
        .le-faq-title { font-family: var(--H); font-size: clamp(36px,5vw,68px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; margin-top: 12px; }
        .le-faq-row { display: grid; grid-template-columns: 1fr 1.2fr; gap: 48px; align-items: start; padding: 36px var(--page-px,48px); border-bottom: 1px solid var(--border); transition: background .25s; }
        .le-faq-row:hover { background: var(--glass); }
        .le-faq-q { font-family: var(--H); font-size: clamp(16px,1.6vw,22px); font-weight: 800; letter-spacing: -.025em; }
        .le-faq-a { font-size: 14px; color: var(--muted); line-height: 1.8; }

        .le-fcta-section { padding: 160px 0; border-top: 1px solid var(--border); }
        .le-fcta-label { display: flex; align-items: center; gap: 24px; margin-bottom: 48px; }
        .le-fcta-rule { flex: 1; height: 1px; background: var(--border); }
        .le-fcta-title { font-family: var(--H); font-size: clamp(56px,11vw,160px); font-weight: 900; letter-spacing: -.055em; line-height: .88; margin-bottom: 48px; }
        .le-fcta-sub { font-size: 17px; color: var(--muted); line-height: 1.8; max-width: 500px; margin-bottom: 32px; }
        .le-fcta-actions { display: flex; gap: 14px; flex-wrap: wrap; }

        @media (max-width: 900px) {
          .le-sv-grid { grid-template-columns: repeat(2,1fr); }
          .le-more-grid { grid-template-columns: repeat(2,1fr); }
          .le-faq-row { grid-template-columns: 1fr; gap: 12px; }
          .le-series-row { grid-template-columns: 60px 1fr auto; gap: 24px; }
          .le-ep-row { grid-template-columns: 64px 1fr auto; gap: 16px; }
          .le-ep-dur { display: none; }
        }
        @media (max-width: 640px) {
          .le-more-grid { grid-template-columns: 1fr; }
          .le-series-row { grid-template-columns: 1fr auto; }
          .le-series-num { display: none; }
          .le-fcta-section { padding: 100px 0; }
          .le-fcta-title { font-size: clamp(40px,14vw,80px); margin-bottom: 32px; }
        }
      `}</style>
    </>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import ClipReveal from '@/components/ClipReveal'
import AnimatedText from '@/components/AnimatedText'
import AnimatedCounter from '@/components/AnimatedCounter'
import SplitWipe from '@/components/SplitWipe'
import DownloadButtons from '@/components/DownloadButtons'
import { IMG } from '@/lib/storage'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Infrastructure You Own. Intelligence You Control. — Marcus Vance',
  description:
    'AI-powered P2P distributed platform. 1,400+ courses, exclusive podcasts, personal AI advisor. Download the Android APK and own your intelligence network.',
  robots: { index: true, follow: true },
}

const PHASES = [
  {
    num: '001', phase: 'DEPLOY',
    title: 'Deploy\nyour node.',
    desc: 'The moment you download the app, you become part of the Marcus Vance P2P network. Your device becomes an active node — sharing intelligence, earning credits, and compounding its value over time.',
    tag: 'P2P',
  },
  {
    num: '002', phase: 'LEARN',
    title: 'Train\nthe system.',
    desc: '1,400+ premium courses feed directly into your intelligence layer. Every module you complete expands the AI advisor\'s context. The more you learn, the smarter your advisor becomes.',
    tag: 'INTELLIGENCE',
  },
  {
    num: '003', phase: 'ADVISE',
    title: 'Deploy\nyour AI.',
    desc: 'ELISE — your personal AI advisor — is always active. Ask it anything about business, marketing, funnels, mindset. It draws from your course library and the full Marcus Vance knowledge base.',
    tag: 'AI ADVISOR',
  },
  {
    num: '004', phase: 'SCALE',
    title: 'Run\nthe network.',
    desc: 'As your P2P node grows in value, so does your network. Marcus Vance is not just a learning platform — it\'s a sovereign infrastructure for intelligence and revenue generation.',
    tag: 'SOVEREIGN',
  },
]

const DISCIPLINES = [
  { num: '001', label: 'AI ADVISOR (ELISE)', desc: 'Always-on personal intelligence, trained on 1,400+ courses' },
  { num: '002', label: 'P2P NETWORK LAYER', desc: 'Distributed nodes, credits, offline-capable infrastructure' },
  { num: '003', label: 'COURSE INTELLIGENCE', desc: '1,400+ courses indexed and queryable by your AI' },
  { num: '004', label: 'PODCAST INTELLIGENCE', desc: '111+ episodes across 25 series, all downloadable' },
  { num: '005', label: 'OPERATOR NETWORK', desc: '12,000+ operators sharing intelligence in real time' },
]

const RESULTS = [
  { q: 'In 3 months I quit my job. Generated $11,000 applying exactly what Marcus teaches in the funnel module.', n: 'Jordan M.', role: 'Ex-employee → Entrepreneur', badge: '+$11k/mo', init: 'JM', study: '01' },
  { q: 'My Instagram went from 200 to 18,000 followers organically in 6 weeks. Revenue: ×4.', n: 'Sarah A.', role: 'Wellness coach', badge: '×90 audience', init: 'SA', study: '02' },
  { q: 'The AI advisor alone saved me 12 hours a week. The courses are what scaled my revenue.', n: 'Kevin T.', role: 'E-commerce', badge: '12h/wk saved', init: 'KT', study: '03' },
  { q: 'Revenue ×3 in 4 months. The system runs itself now — I just manage the outputs.', n: 'Marie P.', role: 'Freelance consultant', badge: '×3 revenue', init: 'MP', study: '04' },
  { q: 'The P2P network alone is worth 10x the download. Pure leverage.', n: 'Romain D.', role: 'Media buyer', badge: '×10 leverage', init: 'RD', study: '05' },
  { q: 'ROI over the last 12 months is 847%. Best investment of my career.', n: 'Aïcha N.', role: 'Digital agency', badge: '×8.5 ROI', init: 'AN', study: '06' },
]

const PAIN_POINTS = [
  { num: '01', headline: 'You\'re renting intelligence you don\'t own.', body: 'SaaS subscriptions, ChatGPT limits, third-party platforms. Your intelligence infrastructure belongs to someone else.' },
  { num: '02', headline: 'Your AI has no memory of your business.', body: 'Generic chatbots know nothing about you. Every query starts from zero. That\'s not intelligence — that\'s a search engine.' },
  { num: '03', headline: 'You\'re dependent on platforms that can shut you down.', body: 'Your business is built on infrastructure you don\'t control. One policy change and everything stops.' },
  { num: '04', headline: 'You have 12 tools. Not one system.', body: 'Scattered apps, no unified intelligence layer, no compounding. Tools don\'t compound — systems do.' },
]

const FAQ_ITEMS = [
  { q: 'What exactly is the P2P network?', a: 'Your device becomes an active node in the Marcus Vance distributed network. As the network grows, every node — including yours — gets smarter. Intelligence compounds automatically.' },
  { q: 'What\'s different about ELISE vs ChatGPT?', a: 'ELISE is trained on 1,400+ Marcus Vance courses and your specific learning history. It knows your business context. ChatGPT doesn\'t. That\'s the difference between a generic tool and your personal intelligence layer.' },
  { q: 'Is it actually free?', a: 'Yes. 100% free. No subscription, no credit card, no hidden fees. Download, activate, and your intelligence infrastructure is live.' },
  { q: 'How long before the system produces value?', a: 'ELISE is active on first launch. The P2P network connects on download. Courses start compounding from module one. First results in 2–4 weeks for most operators.' },
  { q: 'What if I want to stop?', a: 'Uninstall in 10 seconds. No card required, no commitment, no cancellation flow. Zero risk — by design.' },
]

const MQ = ['INTELLIGENCE YOU OWN','AI ADVISOR','P2P NETWORK','18 AGENTS ACTIVE','1,400+ COURSES','ELISE SYSTEM','OFFLINE-CAPABLE','DISTRIBUTED NODES','MARCUS VANCE NETWORK','SOVEREIGN SYSTEM']

export default function LandingCPage() {
  return (
    <>
      {/* ── HERO ─────────────────────────── */}
      <section className="lc-hero">
        <div className="lc-hero-bg" />
        <div className="lc-hero-grid" aria-hidden />
        <div className="container lc-hero-inner">
          <ClipReveal direction="fade">
            <div className="lc-hero-badge">
              <span className="lc-live-dot" />
              <span className="cat-num">30+ AI AGENTS ACTIVE · P2P NETWORK LIVE · 1,400+ COURSES</span>
            </div>
          </ClipReveal>
          <AnimatedText
            html={`Your<br>Intelligence<br><em class="grad-text" style="font-style:normal">Infrastructure.</em>`}
            as="h1"
            className="lc-hero-h1"
            by="words"
            stagger={0.07}
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p className="lc-hero-sub">
              Not a course platform. A sovereign intelligence system. AI advisor, P2P distributed network,
              1,400+ courses — all owned by you, all in your pocket. Free. No credit card. No conditions.
            </p>
            <div className="lc-hero-actions">
              <DownloadButtons size="lg" />
              <Link href="/intelligence" className="btn-outline" style={{ fontSize: 14 }}>Meet ELISE →</Link>
            </div>
            <div className="lc-hero-trust">
              {['Free download', 'No credit card required', 'Instant access', 'Android APK'].map((item, i) => (
                <span key={i} className="lc-trust-chip"><span className="lc-trust-check">✓</span>{item}</span>
              ))}
            </div>
          </ClipReveal>
        </div>
      </section>

      {/* ── MARQUEE ──────────────────────── */}
      <div className="lc-mq-wrap">
        <div className="lc-mq-inner">
          {[...MQ, ...MQ].map((t, i) => (
            <span key={i} className="lc-mq-item">{t}<span className="lc-mq-dot"> ·</span></span>
          ))}
        </div>
      </div>

      {/* ── PROBLEM/PAIN ─────────────────── */}
      <section className="lc-pain-section">
        <div className="lc-pain-eyebrow">
          <ClipReveal direction="left">
            <span className="cat-num">THE PROBLEM</span>
          </ClipReveal>
          <div className="lc-pain-rule" />
        </div>
        <div className="container lc-pain-headline-wrap">
          <AnimatedText
            html={`You have tools.<br><em class="grad-text" style="font-style:normal">Not a system.</em>`}
            as="h2"
            className="lc-pain-title"
            by="words"
            stagger={0.06}
            triggerStart="top 88%"
          />
        </div>
        {PAIN_POINTS.map((p, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.05}>
            <div className="lc-pain-row">
              <span className="lc-pain-num">{p.num}</span>
              <div className="lc-pain-content">
                <h3 className="lc-pain-h3">{p.headline}</h3>
                <p className="lc-pain-body">{p.body}</p>
              </div>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── STATEMENT ────────────────────── */}
      <section className="lc-stmt">
        <div className="lc-stmt-bg" />
        <div className="lc-stmt-layout">
          <SplitWipe className="lc-stmt-img-col">
            <div className="lc-stmt-img-inner">
              <Image src={IMG.marcusOfficial} alt="Marcus Vance" fill sizes="50vw" className="lc-stmt-photo" />
              <div className="lc-stmt-img-grad" />
              <div className="lc-stmt-img-scan" />
              <div className="lc-stmt-float">
                <span className="cat-num" style={{ display: 'block', marginBottom: 8 }}>ELISE SYSTEM — 2026</span>
                <p className="lc-stmt-float-q">&ldquo;30+ agents. One mission. Your results.&rdquo;</p>
              </div>
            </div>
          </SplitWipe>
          <div className="lc-stmt-text-col">
            <ClipReveal direction="fade">
              <span className="cat-num" style={{ display: 'block', marginBottom: 32 }}>02 / THE SYSTEM</span>
            </ClipReveal>
            <AnimatedText
              html={`Built to<br>think for<br><em class="grad-text" style="font-style:normal">you.</em>`}
              as="h2"
              className="lc-stmt-h2"
              by="chars"
              stagger={0.018}
              triggerStart="top 85%"
            />
            <ClipReveal direction="fade" delay={0.4}>
              <p className="lc-stmt-sub">
                ELISE is not a chatbot. It's a 18-agent intelligence system that runs the platform,
                answers your questions, and compounds your learning. Download once. Deploy forever.
              </p>
              <div className="lc-stmt-actions">
                <DownloadButtons size="lg" />
                <Link href="/intelligence" className="btn-outline" style={{ fontSize: 13 }}>Explore ELISE Intelligence →</Link>
              </div>
            </ClipReveal>
          </div>
        </div>
      </section>

      {/* ── INTELLIGENCE STRIP ──────────── */}
      <ClipReveal direction="fade">
        <Link href="/intelligence" className="lc-intel-strip">
          <div className="lc-intel-live">
            <span className="lc-intel-dot" />
            <span className="cat-num">LIVE — 30+ AI AGENTS OPERATIONAL</span>
          </div>
          <div className="lc-intel-rule" />
          <p className="lc-intel-copy">
            This site, these courses, this system — designed, deployed and operated by artificial intelligence.
          </p>
          <div className="lc-intel-rule" />
          <span className="lc-intel-cta">Discover ELISE Intelligence&nbsp;&nbsp;→</span>
        </Link>
      </ClipReveal>

      {/* ── PHASES ──────────────────────── */}
      <section className="lc-ph-section">
        <div className="lc-ph-eyebrow">
          <ClipReveal direction="left">
            <span className="cat-num">03 / THE INTELLIGENCE STACK</span>
          </ClipReveal>
          <div className="lc-ph-line" />
        </div>
        {PHASES.map((p, i) => (
          <div key={i} className="lc-ph-row">
            <div className="lc-ph-row-num">
              <ClipReveal direction="up">
                <span className="lc-ph-big-num">{p.num}</span>
              </ClipReveal>
            </div>
            <div className="lc-ph-row-content">
              <div className="lc-ph-row-left">
                <span className="cat-num">PHASE / {p.phase}</span>
                <AnimatedText
                  html={p.title.replace(/\n/g, '<br>')}
                  as="h3"
                  className="lc-ph-title"
                  by="words"
                  stagger={0.06}
                  triggerStart="top 88%"
                />
              </div>
              <div className="lc-ph-row-right">
                <ClipReveal direction="fade" delay={0.1}>
                  <p className="lc-ph-desc">{p.desc}</p>
                  <span className="lc-ph-tag">— {p.tag}</span>
                </ClipReveal>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* ── STATS ───────────────────────── */}
      <section className="lc-sv-section">
        <div className="container">
          <div className="lc-sv-grid">
            {[
              { value: 30,    suffix: '+',  decimals: 0, label: 'AI AGENTS ACTIVE' },
              { value: 1400,  suffix: '+',  decimals: 0, label: 'COURSES INDEXED' },
              { value: 25,    suffix: '',   decimals: 0, label: 'PODCAST SERIES' },
              { value: 12400, suffix: '+',  decimals: 0, label: 'P2P NODE OPERATORS' },
            ].map((s, i) => (
              <ClipReveal key={i} direction="up" delay={i * 0.07}>
                <div className="lc-sv-item">
                  <div className="lc-sv-num">
                    <AnimatedCounter value={s.value} suffix={s.suffix} decimals={s.decimals} />
                  </div>
                  <div className="cat-num lc-sv-label">{s.label}</div>
                </div>
              </ClipReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── DISCIPLINES ─────────────────── */}
      <section className="lc-disc-section">
        <div className="lc-disc-eyebrow">
          <ClipReveal direction="fade">
            <span className="cat-num">04 / INTELLIGENCE MODULES</span>
          </ClipReveal>
          <div className="lc-disc-rule" />
          <ClipReveal direction="fade" delay={0.1}>
            <p className="lc-disc-sub">5 layers · 1 unified system</p>
          </ClipReveal>
        </div>
        {DISCIPLINES.map((d, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.04}>
            <Link href="/download" className="lc-disc-row">
              <span className="lc-disc-num">{d.num}</span>
              <div className="lc-disc-main">
                <h3 className="lc-disc-label">{d.label}</h3>
                <p className="lc-disc-desc">{d.desc}</p>
              </div>
              <div className="lc-disc-meta">
                <span className="lc-disc-arrow">→</span>
              </div>
            </Link>
          </ClipReveal>
        ))}
      </section>

      {/* ── RESULTS ─────────────────────── */}
      <section className="lc-trow-section">
        <div className="lc-trow-header">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>05 / OPERATOR RESULTS</span>
            <h2 className="lc-trow-title">
              The network<br />
              <em className="grad-text" style={{ fontStyle: 'normal' }}>delivers.</em>
            </h2>
          </ClipReveal>
          <ClipReveal direction="fade">
            <DownloadButtons size="sm" />
          </ClipReveal>
        </div>
        {RESULTS.map((t, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.04}>
            <div className="lc-trow">
              <span className="lc-trow-idx">{t.study}</span>
              <div className="lc-trow-avatar">{t.init}</div>
              <div className="lc-trow-info">
                <span className="lc-trow-name">{t.n}</span>
                <span className="lc-trow-role">{t.role}</span>
              </div>
              <p className="lc-trow-quote">&ldquo;{t.q}&rdquo;</p>
              <span className="lc-trow-badge">{t.badge}</span>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── FAQ ──────────────────────────── */}
      <section className="lc-faq-section">
        <div className="lc-faq-header">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>06 / FREQUENTLY ASKED</span>
            <h2 className="lc-faq-title">
              Before you<br />
              <em className="grad-text" style={{ fontStyle: 'normal' }}>deploy.</em>
            </h2>
          </ClipReveal>
        </div>
        {FAQ_ITEMS.map((item, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.04}>
            <div className="lc-faq-row">
              <p className="lc-faq-q">{item.q}</p>
              <p className="lc-faq-a">{item.a}</p>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── GUARANTEE ────────────────────── */}
      <section className="lc-guarantee-section">
        <div className="container">
          <ClipReveal direction="fade">
            <div className="lc-guarantee-inner">
              <div className="lc-guarantee-icon">
                <svg width="24" height="28" viewBox="0 0 24 28" fill="none">
                  <path d="M12 1L23 5.5V14C23 20.5 18.5 26 12 27.5C5.5 26 1 20.5 1 14V5.5L12 1Z" stroke="currentColor" strokeWidth="1.2" fill="none"/>
                  <path d="M7 14l3.5 3.5L17 10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="lc-guarantee-text">
                <p className="lc-guarantee-headline">Zero risk. By design.</p>
                <p className="lc-guarantee-sub">No credit card · No commitment · Uninstall in 10 seconds · Free forever</p>
              </div>
              <DownloadButtons size="sm" />
            </div>
          </ClipReveal>
        </div>
      </section>

      {/* ── APP SECTION ─────────────────── */}
      <section className="lc-app-section">
        <div className="container">
          <div className="lc-app-inner">
            <div className="lc-app-text">
              <ClipReveal direction="up">
                <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>MARCUS VANCE — YOUR SOVEREIGN SYSTEM</span>
                <h2 className="lc-app-title">
                  Your network.<br />
                  <em className="grad-text" style={{ fontStyle: 'normal' }}>Your rules.</em>
                </h2>
              </ClipReveal>
              <ClipReveal direction="fade" delay={0.15}>
                <p className="lc-app-sub">
                  AI advisor · P2P network · 1,400+ courses · 111 podcast episodes · Offline mode
                </p>
              </ClipReveal>
              <ClipReveal direction="fade" delay={0.25}>
                <DownloadButtons size="lg" />
                <p className="cat-num" style={{ marginTop: 16, opacity: .35 }}>No credit card required · Free forever</p>
              </ClipReveal>
            </div>
            <ClipReveal direction="up" delay={0.1}>
              <div className="lc-app-mockup">
                <div className="lc-app-phone">
                  <div className="lc-app-notch" />
                  <div className="lc-app-screen">
                    <div className="lc-app-screen-hdr">
                      <span className="lc-app-eyebrow">ELISE SYSTEM</span>
                      <div className="lc-app-rule" />
                    </div>
                    <div className="lc-app-screen-hero">
                      <span className="lc-app-screen-num">18</span>
                      <span className="lc-app-screen-lbl">AGENTS ACTIVE</span>
                    </div>
                    {['ELISE AI','P2P Network','Courses','Podcasts','Intelligence'].map((c, i) => (
                      <div key={c} className="lc-app-row">
                        <span className="lc-app-row-num">{String(i+1).padStart(2,'0')}</span>
                        <span className="lc-app-row-cat">{c}</span>
                        <span className="lc-app-row-arr">→</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ClipReveal>
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────── */}
      <section className="lc-fcta-section">
        <div className="container">
          <ClipReveal direction="fade">
            <div className="lc-fcta-label">
              <span className="cat-num">MARCUS VANCE NETWORK — 2026</span>
              <div className="lc-fcta-rule" />
            </div>
          </ClipReveal>
          <AnimatedText
            html={`Your<br>network.<br><em class="grad-text" style="font-style:normal">Download it.</em>`}
            as="h2"
            className="lc-fcta-title"
            by="chars"
            stagger={0.016}
            triggerStart="top 88%"
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p className="lc-fcta-sub">
              30+ AI agents. 1,400+ courses. P2P network. All yours, all free, all in one APK download.
              No subscription. No credit card. No conditions.
            </p>
            <div className="lc-fcta-actions">
              <DownloadButtons size="lg" />
            </div>
            <p className="cat-num" style={{ marginTop: 32, display: 'block', opacity: .35 }}>
              Free · Android APK · No card needed
            </p>
          </ClipReveal>
        </div>
      </section>

      <style>{`
        /* HERO */
        .lc-hero {
          min-height: 90vh; display: flex; align-items: center;
          padding: calc(var(--nav-h,80px) + 80px) 0 100px;
          position: relative; overflow: hidden; border-bottom: 1px solid var(--border);
        }
        .lc-hero-bg {
          position: absolute; inset: 0; pointer-events: none;
          background:
            radial-gradient(ellipse 65% 55% at 22% 60%, rgba(196,150,58,.07) 0%, transparent 60%),
            radial-gradient(ellipse 55% 65% at 85% 25%, rgba(196,150,58,.04) 0%, transparent 55%);
        }
        .lc-hero-grid {
          position: absolute; inset: 0; pointer-events: none; opacity: .032;
          background-image: linear-gradient(var(--border2,rgba(255,255,255,.12)) 1px, transparent 1px),
                            linear-gradient(90deg, var(--border2,rgba(255,255,255,.12)) 1px, transparent 1px);
          background-size: 72px 72px;
          mask-image: radial-gradient(ellipse 60% 65% at 22% 60%, black 0%, transparent 80%);
          -webkit-mask-image: radial-gradient(ellipse 60% 65% at 22% 60%, black 0%, transparent 80%);
        }
        .lc-hero-inner { position: relative; z-index: 1; max-width: 860px; }
        .lc-hero-badge {
          display: inline-flex; align-items: center; gap: 10px;
          background: rgba(196,150,58,.06); border: 1px solid rgba(196,150,58,.18);
          border-radius: 100px; padding: 6px 16px; margin-bottom: 44px; width: fit-content;
        }
        .lc-live-dot {
          width: 7px; height: 7px; border-radius: 50%; background: #3fb950; flex-shrink: 0;
          animation: lc-pulse 2s ease-in-out infinite; box-shadow: 0 0 6px rgba(63,185,80,.4);
        }
        @keyframes lc-pulse { 0%,100%{opacity:1}50%{opacity:.3} }
        .lc-hero-h1 {
          font-family: var(--H); font-size: clamp(56px,10vw,136px);
          font-weight: 900; letter-spacing: -0.055em; line-height: 0.88; margin-bottom: 36px;
        }
        .lc-hero-sub { font-size: 17px; color: var(--muted); line-height: 1.85; max-width: 560px; margin-bottom: 40px; }
        .lc-hero-actions { display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 20px; }
        .lc-hero-note { opacity: .35; display: block; }

        /* MARQUEE */
        .lc-mq-wrap { overflow: hidden; border-bottom: 1px solid var(--border); background: rgba(196,150,58,.018); padding: 14px 0; }
        .lc-mq-inner { display: flex; white-space: nowrap; animation: lc-mq 38s linear infinite; will-change: transform; }
        @keyframes lc-mq { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        .lc-mq-item { display: inline-block; padding: 0 28px; font-family: var(--MONO); font-size: 9px; font-weight: 600; letter-spacing: .14em; color: var(--muted); text-transform: uppercase; }
        .lc-mq-dot { color: var(--gold2); opacity: .5; }

        /* STATEMENT */
        .lc-stmt { position: relative; border-top: 1px solid var(--border); overflow: hidden; }
        .lc-stmt-bg { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 80% 60% at 100% 50%, rgba(196,150,58,.06) 0%, transparent 60%), radial-gradient(ellipse 60% 80% at 0% 50%, rgba(196,150,58,.03) 0%, transparent 60%); }
        .lc-stmt-layout { display: grid; grid-template-columns: 1fr 1fr; min-height: 80vh; }
        .lc-stmt-img-col { position: relative; border-right: 1px solid var(--border); }
        .lc-stmt-img-inner { position: relative; height: 100%; min-height: 80vh; overflow: hidden; }
        .lc-stmt-photo { object-fit: cover; object-position: center top; filter: brightness(.82) contrast(1.08); }
        .lc-stmt-img-grad { position: absolute; inset: 0; background: linear-gradient(to right, rgba(5,6,9,.28) 0%, transparent 55%), linear-gradient(to top, rgba(5,6,9,.55) 0%, transparent 40%); pointer-events: none; }
        .lc-stmt-img-scan { position: absolute; inset: 0; background: repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,.008) 3px, rgba(255,255,255,.008) 4px); }
        .lc-stmt-float { position: absolute; bottom: 48px; left: 40px; right: 40px; background: rgba(5,6,9,.7); border: 1px solid var(--border2); border-radius: 14px; padding: 24px 28px; backdrop-filter: blur(12px); }
        .lc-stmt-float-q { font-family: var(--H); font-size: clamp(15px,1.4vw,20px); font-weight: 700; font-style: italic; line-height: 1.5; color: var(--fg2); letter-spacing: -.02em; }
        .lc-stmt-text-col { padding: 80px var(--page-px,48px); display: flex; flex-direction: column; justify-content: center; position: relative; z-index: 1; }
        .lc-stmt-h2 { font-family: var(--H); font-size: clamp(44px,6.5vw,100px); font-weight: 900; letter-spacing: -0.055em; line-height: .88; margin-bottom: 48px; }
        .lc-stmt-sub { font-size: 16px; color: var(--muted); line-height: 1.8; max-width: 420px; margin-bottom: 32px; }
        .lc-stmt-actions { display: flex; gap: 14px; flex-wrap: wrap; }

        /* INTEL STRIP */
        .lc-intel-strip { display: flex; align-items: center; gap: 28px; padding: 22px var(--page-px,48px); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); background: var(--bg1); text-decoration: none; color: inherit; transition: background .25s; cursor: pointer; }
        .lc-intel-strip:hover { background: var(--glass); }
        .lc-intel-strip:hover .lc-intel-cta { color: var(--gold2); }
        .lc-intel-live { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
        .lc-intel-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--gold2); flex-shrink: 0; animation: lc-intel-pulse 2.4s ease-in-out infinite; }
        @keyframes lc-intel-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.35;transform:scale(.75)} }
        .lc-intel-rule { flex: 1; height: 1px; background: var(--border); }
        .lc-intel-copy { font-size: 13px; color: var(--muted); white-space: nowrap; flex-shrink: 0; margin: 0; }
        .lc-intel-cta { font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--border2); white-space: nowrap; flex-shrink: 0; transition: color .2s; }
        @media (max-width: 900px) { .lc-intel-copy { display: none; } }

        /* PHASES */
        .lc-ph-section { padding: 0; border-top: 1px solid var(--border); }
        .lc-ph-eyebrow { display: flex; align-items: center; gap: 24px; padding: 40px var(--page-px,48px); border-bottom: 1px solid var(--border); }
        .lc-ph-line { flex: 1; height: 1px; background: var(--border); }
        .lc-ph-row { display: grid; grid-template-columns: 160px 1fr; border-bottom: 1px solid var(--border); min-height: 200px; }
        .lc-ph-row-num { border-right: 1px solid var(--border); display: flex; align-items: center; justify-content: center; padding: 40px 24px; }
        .lc-ph-big-num { font-family: var(--MONO); font-size: clamp(48px,7vw,100px); font-weight: 400; color: var(--border2); letter-spacing: -.04em; line-height: 1; }
        .lc-ph-row-content { display: grid; grid-template-columns: 1fr 1fr; }
        .lc-ph-row-left { padding: 40px var(--page-px,48px); border-right: 1px solid var(--border); display: flex; flex-direction: column; gap: 16px; }
        .lc-ph-title { font-family: var(--H); font-size: clamp(28px,3.5vw,50px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; }
        .lc-ph-row-right { padding: 40px var(--page-px,48px); display: flex; flex-direction: column; justify-content: center; gap: 16px; }
        .lc-ph-desc { font-size: 14px; color: var(--muted); line-height: 1.85; max-width: 440px; }
        .lc-ph-tag { font-family: var(--MONO); font-size: 10px; letter-spacing: .14em; color: var(--gold2); text-transform: uppercase; }

        /* STATS */
        .lc-sv-section { padding: 72px 0; border-top: 1px solid var(--border); background: var(--bg1); }
        .lc-sv-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 1px; border: 1px solid var(--border); border-radius: 16px; overflow: hidden; background: var(--border); }
        .lc-sv-item { background: var(--bg1); padding: 36px 32px; display: flex; flex-direction: column; gap: 10px; transition: background .3s; }
        .lc-sv-item:hover { background: var(--bg2,var(--bg)); }
        .lc-sv-num { font-family: var(--H); font-size: clamp(36px,4.5vw,60px); font-weight: 900; letter-spacing: -.04em; line-height: 1; background: linear-gradient(135deg,var(--gold),var(--gold2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .lc-sv-label { opacity: .6; }

        /* DISCIPLINES */
        .lc-disc-section { border-top: 1px solid var(--border); }
        .lc-disc-eyebrow { display: flex; align-items: center; gap: 24px; padding: 40px var(--page-px,48px); border-bottom: 1px solid var(--border); }
        .lc-disc-rule { flex: 1; height: 1px; background: var(--border); }
        .lc-disc-sub { font-size: 12px; color: var(--muted); white-space: nowrap; }
        .lc-disc-row { display: grid; grid-template-columns: 100px 1fr auto; align-items: center; gap: 40px; padding: 32px var(--page-px,48px); border-bottom: 1px solid var(--border); text-decoration: none; color: inherit; transition: background .25s; position: relative; }
        .lc-disc-row::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--gold2); transform: scaleY(0); transition: transform .3s cubic-bezier(.16,1,.3,1); transform-origin: bottom; }
        .lc-disc-row:hover { background: var(--glass); }
        .lc-disc-row:hover::before { transform: scaleY(1); }
        .lc-disc-num { font-family: var(--MONO); font-size: clamp(32px,4vw,52px); font-weight: 400; color: var(--border2); letter-spacing: -.04em; line-height: 1; }
        .lc-disc-label { font-family: var(--H); font-size: clamp(20px,3vw,42px); font-weight: 900; letter-spacing: -.04em; margin-bottom: 6px; }
        .lc-disc-desc { font-size: 13px; color: var(--muted); line-height: 1.5; }
        .lc-disc-meta { display: flex; align-items: center; }
        .lc-disc-arrow { font-size: 18px; color: var(--muted); transition: transform .2s, color .2s; }
        .lc-disc-row:hover .lc-disc-arrow { transform: translateX(6px); color: var(--gold2); }

        /* RESULTS */
        .lc-trow-section { border-top: 1px solid var(--border); background: var(--bg1); }
        .lc-trow-header { display: flex; justify-content: space-between; align-items: flex-end; padding: 72px var(--page-px,48px) 48px; border-bottom: 1px solid var(--border); flex-wrap: wrap; gap: 24px; }
        .lc-trow-title { font-family: var(--H); font-size: clamp(36px,5vw,68px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; margin-top: 12px; }
        .lc-trow { display: grid; grid-template-columns: 56px 48px 180px 1fr auto; align-items: center; gap: 32px; padding: 28px var(--page-px,48px); border-bottom: 1px solid var(--border); transition: background .25s; }
        .lc-trow:hover { background: var(--glass); }
        .lc-trow-idx { font-family: var(--MONO); font-size: clamp(24px,3vw,40px); font-weight: 400; color: var(--border2); letter-spacing: -.04em; line-height: 1; }
        .lc-trow-avatar { width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg,rgba(196,150,58,.22),rgba(232,184,75,.06)); border: 1px solid rgba(196,150,58,.22); display: flex; align-items: center; justify-content: center; font-family: var(--H); font-weight: 800; font-size: 12px; color: var(--gold2); flex-shrink: 0; }
        .lc-trow-info { display: flex; flex-direction: column; gap: 3px; }
        .lc-trow-name { font-family: var(--H); font-weight: 700; font-size: 14px; letter-spacing: -.01em; }
        .lc-trow-role { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; }
        .lc-trow-quote { font-size: 13px; color: var(--fg2); font-style: italic; line-height: 1.5; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; opacity: .8; }
        .lc-trow-badge { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--gold2); background: rgba(196,150,58,.08); border: 1px solid rgba(196,150,58,.2); padding: 5px 14px; border-radius: 100px; white-space: nowrap; text-transform: uppercase; }

        /* APP */
        .lc-app-section { border-top: 1px solid var(--border); background: var(--bg1); }
        .lc-app-inner { display: grid; grid-template-columns: 1fr auto; gap: 80px; align-items: center; padding: 80px var(--page-px,48px); }
        .lc-app-title { font-family: var(--H); font-size: clamp(40px,5vw,72px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; margin-top: 16px; margin-bottom: 24px; }
        .lc-app-sub { font-size: 14px; color: var(--fg2); line-height: 1.7; max-width: 480px; margin-bottom: 32px; }
        .lc-app-mockup { display: flex; justify-content: center; }
        .lc-app-phone { width: 260px; height: 520px; background: var(--bg); border-radius: 36px; border: 1.5px solid var(--border2); overflow: hidden; position: relative; box-shadow: 0 40px 80px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.06); }
        .lc-app-notch { position: absolute; top: 0; left: 50%; transform: translateX(-50%); width: 100px; height: 28px; background: var(--bg); border-radius: 0 0 16px 16px; z-index: 10; border: 1px solid var(--border); border-top: none; }
        .lc-app-screen { padding: 44px 20px 20px; height: 100%; display: flex; flex-direction: column; gap: 8px; }
        .lc-app-screen-hdr { display: flex; align-items: center; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--border); }
        .lc-app-eyebrow { font-size: 8px; font-weight: 700; letter-spacing: 3px; color: var(--gold2); }
        .lc-app-rule { flex: 1; height: 1px; background: var(--border); }
        .lc-app-screen-hero { text-align: center; padding: 16px 0; }
        .lc-app-screen-num { display: block; font-family: var(--MONO); font-size: 52px; font-weight: 900; color: var(--gold2); letter-spacing: -2px; line-height: 1; }
        .lc-app-screen-lbl { font-size: 8px; font-weight: 700; letter-spacing: 3px; color: var(--muted); }
        .lc-app-row { display: flex; align-items: center; gap: 10px; padding: 8px 12px; background: var(--bg1); border-radius: 8px; border: 1px solid var(--border); }
        .lc-app-row-num { font-family: var(--MONO); font-size: 10px; color: var(--muted); width: 20px; }
        .lc-app-row-cat { flex: 1; font-size: 11px; font-weight: 700; color: var(--fg); }
        .lc-app-row-arr { font-size: 9px; color: var(--gold2); }

        /* CTA */
        .lc-fcta-section { padding: 160px 0; border-top: 1px solid var(--border); }
        .lc-fcta-label { display: flex; align-items: center; gap: 24px; margin-bottom: 48px; }
        .lc-fcta-rule { flex: 1; height: 1px; background: var(--border); }
        .lc-fcta-title { font-family: var(--H); font-size: clamp(56px,11vw,160px); font-weight: 900; letter-spacing: -.055em; line-height: .88; margin-bottom: 48px; }
        .lc-fcta-sub { font-size: 17px; color: var(--muted); line-height: 1.8; max-width: 500px; margin-bottom: 32px; }
        .lc-fcta-actions { display: flex; gap: 14px; flex-wrap: wrap; }

        /* TRUST CHIPS */
        .lc-hero-trust { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 8px; }
        .lc-trust-chip { display: inline-flex; align-items: center; gap: 6px; font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--fg2); text-transform: uppercase; }
        .lc-trust-check { color: var(--gold2); font-size: 12px; font-weight: 700; }

        /* PROBLEM/PAIN */
        .lc-pain-section { border-top: 1px solid var(--border); }
        .lc-pain-eyebrow { display: flex; align-items: center; gap: 24px; padding: 40px var(--page-px,48px); border-bottom: 1px solid var(--border); }
        .lc-pain-rule { flex: 1; height: 1px; background: var(--border); }
        .lc-pain-headline-wrap { padding: 72px var(--page-px,48px) 48px; }
        .lc-pain-title { font-family: var(--H); font-size: clamp(36px,5vw,72px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; }
        .lc-pain-row { display: grid; grid-template-columns: 80px 1fr; align-items: start; gap: 32px; padding: 32px var(--page-px,48px); border-bottom: 1px solid var(--border); transition: background .25s; }
        .lc-pain-row:hover { background: var(--glass); }
        .lc-pain-num { font-family: var(--MONO); font-size: clamp(28px,4vw,48px); font-weight: 400; color: rgba(196,150,58,.2); letter-spacing: -.04em; line-height: 1.1; }
        .lc-pain-content { display: flex; flex-direction: column; gap: 8px; padding-top: 4px; }
        .lc-pain-h3 { font-family: var(--H); font-size: clamp(18px,2.2vw,26px); font-weight: 800; letter-spacing: -.03em; color: var(--fg); }
        .lc-pain-body { font-size: 14px; color: var(--muted); line-height: 1.75; max-width: 540px; }

        /* FAQ */
        .lc-faq-section { border-top: 1px solid var(--border); background: var(--bg1); }
        .lc-faq-header { padding: 72px var(--page-px,48px) 48px; border-bottom: 1px solid var(--border); }
        .lc-faq-title { font-family: var(--H); font-size: clamp(36px,5vw,68px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; margin-top: 12px; }
        .lc-faq-row { display: grid; grid-template-columns: 1fr 1.2fr; gap: 48px; align-items: start; padding: 36px var(--page-px,48px); border-bottom: 1px solid var(--border); transition: background .25s; }
        .lc-faq-row:hover { background: var(--glass); }
        .lc-faq-q { font-family: var(--H); font-size: clamp(16px,1.6vw,22px); font-weight: 800; letter-spacing: -.025em; color: var(--fg); }
        .lc-faq-a { font-size: 14px; color: var(--muted); line-height: 1.8; }

        /* GUARANTEE */
        .lc-guarantee-section { padding: 48px 0; border-top: 1px solid var(--border); }
        .lc-guarantee-inner { display: flex; align-items: center; gap: 24px; padding: 32px 40px; border: 1px solid rgba(196,150,58,.2); border-radius: 16px; background: rgba(196,150,58,.04); flex-wrap: wrap; }
        .lc-guarantee-icon { color: var(--gold2); flex-shrink: 0; }
        .lc-guarantee-text { flex: 1; min-width: 200px; }
        .lc-guarantee-headline { font-family: var(--H); font-size: 20px; font-weight: 800; letter-spacing: -.025em; color: var(--fg); margin-bottom: 4px; }
        .lc-guarantee-sub { font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; }

        /* RESPONSIVE */
        @media (max-width: 1000px) {
          .lc-stmt-layout { grid-template-columns: 1fr; }
          .lc-stmt-img-col { display: none; }
          .lc-stmt-text-col { padding: 72px var(--page-px,48px); }
          .lc-ph-row { grid-template-columns: 80px 1fr; }
          .lc-ph-row-content { grid-template-columns: 1fr; }
          .lc-ph-row-right { border-top: 1px solid var(--border); }
        }
        @media (max-width: 900px) {
          .lc-sv-grid { grid-template-columns: repeat(2,1fr); }
          .lc-app-inner { grid-template-columns: 1fr; gap: 48px; }
          .lc-app-mockup { display: none; }
          .lc-trow { grid-template-columns: 48px 44px 1fr auto; gap: 20px; }
          .lc-trow-quote { display: none; }
          .lc-faq-row { grid-template-columns: 1fr; gap: 12px; }
          .lc-guarantee-inner { gap: 16px; padding: 24px; }
        }
        @media (max-width: 768px) {
          .lc-disc-row { grid-template-columns: 64px 1fr auto; gap: 20px; padding: 24px var(--page-px,32px); }
          .lc-disc-desc { display: none; }
        }
        @media (max-width: 640px) {
          .lc-ph-row { grid-template-columns: 1fr; }
          .lc-ph-row-num { display: none; }
          .lc-ph-row-content { grid-template-columns: 1fr; }
          .lc-stmt-text-col { padding: 48px var(--page-px,24px); }
          .lc-stmt-h2 { font-size: clamp(40px,14vw,80px); margin-bottom: 32px; }
          .lc-fcta-section { padding: 100px 0; }
          .lc-fcta-title { font-size: clamp(40px,14vw,80px); margin-bottom: 32px; }
          .lc-pain-row { grid-template-columns: 1fr; gap: 8px; }
          .lc-pain-num { font-size: 22px; }
          .lc-pain-headline-wrap { padding: 48px var(--page-px,24px) 32px; }
          .lc-hero-trust { gap: 10px; }
        }
        @media (max-width: 480px) {
          .lc-disc-row { grid-template-columns: 44px 1fr auto; gap: 12px; }
          .lc-trow { grid-template-columns: 44px 1fr auto; gap: 12px; }
          .lc-trow-idx { display: none; }
        }
      `}</style>
    </>
  )
}

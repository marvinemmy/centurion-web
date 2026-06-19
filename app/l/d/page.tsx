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
  title: "Your Competitors Aren't Waiting. — Marcus Vance",
  description:
    '1,400+ courses, exclusive podcasts, built-in AI advisor. P2P distributed platform. Download the Android APK free — no credit card required.',
  robots: { index: true, follow: true },
}

const PHASES = [
  {
    num: '001', phase: 'ASSESS',
    title: 'Measure\nthe gap.',
    desc: 'Every day without the system is a day your competitors compound their advantage. The gap is measurable. Module 001 quantifies exactly how far you\'re behind — and how fast you can close it.',
    tag: 'URGENCY',
  },
  {
    num: '002', phase: 'BUILD',
    title: 'Build\nyour weapon.',
    desc: '1,400+ courses. An AI advisor. A P2P network. All free, all yours on download. The operators already running this system aren\'t waiting for you to catch up.',
    tag: 'LEVERAGE',
  },
  {
    num: '003', phase: 'DEPLOY',
    title: 'Deploy\nthe system.',
    desc: 'Day one execution. Not someday. The frameworks are battle-tested. The AI is ready. The P2P network is live. Your only job: download and run.',
    tag: 'EXECUTION',
  },
  {
    num: '004', phase: 'COMPOUND',
    title: 'Compound\nthe advantage.',
    desc: 'The more you use the system, the wider the gap grows — in your favor. Courses compound. AI gets smarter. P2P credits accumulate. The lead becomes structural.',
    tag: 'COMPOUNDING',
  },
]

const DISCIPLINES = [
  { num: '001', label: 'MARKETING & FUNNELS', desc: 'Revenue systems that compound automatically' },
  { num: '002', label: 'BUSINESS OPERATIONS', desc: 'Systemize so the machine runs without you' },
  { num: '003', label: 'MINDSET & LEADERSHIP', desc: 'The operating system of high performers' },
  { num: '004', label: 'AI & TECHNOLOGY', desc: '18-agent intelligence infrastructure, built in' },
  { num: '005', label: 'CONTENT & SOCIAL MEDIA', desc: 'Distribution systems that grow on autopilot' },
]

const RESULTS = [
  { q: 'In 3 months I quit my job. Generated $11,000 applying exactly what Marcus teaches in the funnel module.', n: 'Jordan M.', role: 'Ex-employee → Entrepreneur', badge: '+$11k/mo', init: 'JM', study: '01' },
  { q: 'My Instagram went from 200 to 18,000 followers organically in 6 weeks. Revenue: ×4.', n: 'Sarah A.', role: 'Wellness coach', badge: '×90 audience', init: 'SA', study: '02' },
  { q: 'I tried 4 other courses before. None came close. ROI in less than 2 weeks.', n: 'Kevin T.', role: 'E-commerce', badge: '4×ROI', init: 'KT', study: '03' },
  { q: 'Revenue ×3 in 4 months. The mindset module literally changed my life.', n: 'Marie P.', role: 'Freelance consultant', badge: '×3 revenue', init: 'MP', study: '04' },
  { q: 'I reduced my CPL from $18 to $3.40 while doubling my lead volume.', n: 'Romain D.', role: 'Media buyer', badge: 'CPL −81%', init: 'RD', study: '05' },
  { q: 'ROI over the last 12 months is 847%. Best investment of my career.', n: 'Aïcha N.', role: 'Digital agency', badge: '×8.5 ROI', init: 'AN', study: '06' },
]

const PAIN_POINTS = [
  { num: '01', headline: 'Every day without this system, the gap grows.', body: 'Operators already running this network compound their advantage automatically. The delay has a cost — and it\'s measurable.' },
  { num: '02', headline: 'You\'re running on generic tools.', body: 'While operators in this network use AI trained on 1,400+ tested frameworks. Generic tools don\'t compound. Systems do.' },
  { num: '03', headline: 'You don\'t know what you don\'t know.', body: 'The operators already in the network do. That knowledge asymmetry grows every day they stay ahead.' },
  { num: '04', headline: 'You\'re consuming. They\'re executing.', body: 'The library is live. The AI is running. The P2P network is active. The only variable still pending is you.' },
]

const FAQ_ITEMS = [
  { q: 'How much time do I need?', a: 'The system is built for execution, not consumption. 30 minutes a day. First results typically come in 2–4 weeks. Jordan M. generated $11k in his first 3 months.' },
  { q: 'Is it actually free?', a: 'Yes. 100% free. No subscription, no credit card. The operators already running this system paid nothing to start. Neither will you.' },
  { q: 'Will I actually use it?', a: 'The diagnostic module eliminates that question. It tells you exactly where to start based on your current situation — no guessing, no wasted time.' },
  { q: 'What makes this different from other courses?', a: 'It\'s not a course. It\'s an execution system. 1,400+ frameworks, AI advisor, and a P2P network of operators building in real time. The gap between this and a course is structural.' },
  { q: 'What if it doesn\'t work for me?', a: 'Uninstall in 10 seconds. No card, no commitment, no cancellation flow. Zero risk — and the operators in the results section started with the same question.' },
]

const MQ = ["COMPETITORS AREN'T WAITING",'1,400+ COURSES','AI ADVISOR','COMPOUNDING RESULTS','FREE DOWNLOAD','P2P NETWORK','ANDROID APK','NO CREDIT CARD','REAL RESULTS','CENTURION NETWORK']

export default function LandingDPage() {
  return (
    <>
      {/* ── HERO ─────────────────────────── */}
      <section className="ld-hero">
        <div className="ld-hero-bg" />
        <div className="ld-hero-grid" aria-hidden />
        <div className="container ld-hero-inner">
          <ClipReveal direction="fade">
            <div className="ld-hero-badge">
              <span className="ld-live-dot" />
              <span className="cat-num">REAL-TIME — OPERATORS BUILDING RIGHT NOW</span>
            </div>
          </ClipReveal>
          <AnimatedText
            html={`Your competitors<br>aren't<br><em class="grad-text" style="font-style:normal">waiting.</em>`}
            as="h1"
            className="ld-hero-h1"
            by="words"
            stagger={0.065}
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p className="ld-hero-sub">
              1,400+ premium courses, exclusive podcasts, and a built-in AI advisor.
              Every day you wait, the gap widens. Download now — free, no credit card, no conditions.
            </p>
            <div className="ld-hero-actions">
              <DownloadButtons size="lg" />
              <Link href="/about" className="btn-outline" style={{ fontSize: 14 }}>Why Marcus Vance →</Link>
            </div>
            <div className="ld-hero-trust">
              {['Free download', 'No credit card required', 'Instant access', 'Android APK'].map((item, i) => (
                <span key={i} className="ld-trust-chip"><span className="ld-trust-check">✓</span>{item}</span>
              ))}
            </div>
          </ClipReveal>
        </div>
      </section>

      {/* ── MARQUEE ──────────────────────── */}
      <div className="ld-mq-wrap">
        <div className="ld-mq-inner">
          {[...MQ, ...MQ].map((t, i) => (
            <span key={i} className="ld-mq-item">{t}<span className="ld-mq-dot"> ·</span></span>
          ))}
        </div>
      </div>

      {/* ── PROBLEM/PAIN ─────────────────── */}
      <section className="ld-pain-section">
        <div className="ld-pain-eyebrow">
          <ClipReveal direction="left">
            <span className="cat-num">THE COST OF WAITING</span>
          </ClipReveal>
          <div className="ld-pain-rule" />
        </div>
        <div className="container ld-pain-headline-wrap">
          <AnimatedText
            html={`Every day you wait,<br><em class="grad-text" style="font-style:normal">they compound.</em>`}
            as="h2"
            className="ld-pain-title"
            by="words"
            stagger={0.06}
            triggerStart="top 88%"
          />
        </div>
        {PAIN_POINTS.map((p, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.05}>
            <div className="ld-pain-row">
              <span className="ld-pain-num">{p.num}</span>
              <div className="ld-pain-content">
                <h3 className="ld-pain-h3">{p.headline}</h3>
                <p className="ld-pain-body">{p.body}</p>
              </div>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── STATEMENT ────────────────────── */}
      <section className="ld-stmt">
        <div className="ld-stmt-bg" />
        <div className="ld-stmt-layout">
          <SplitWipe className="ld-stmt-img-col">
            <div className="ld-stmt-img-inner">
              <Image src={IMG.stmtVisual} alt="The cost of waiting" fill sizes="50vw" className="ld-stmt-photo" />
              <div className="ld-stmt-img-grad" />
              <div className="ld-stmt-img-scan" />
              <div className="ld-stmt-float">
                <span className="cat-num" style={{ display: 'block', marginBottom: 8 }}>MARCUS VANCE — 2026</span>
                <p className="ld-stmt-float-q">&ldquo;The gap between you and your competition grows every day you don't act.&rdquo;</p>
              </div>
            </div>
          </SplitWipe>
          <div className="ld-stmt-text-col">
            <ClipReveal direction="fade">
              <span className="cat-num" style={{ display: 'block', marginBottom: 32 }}>02 / THE COST OF WAITING</span>
            </ClipReveal>
            <AnimatedText
              html={`Every day<br>is a gap<br><em class="grad-text" style="font-style:normal">widened.</em>`}
              as="h2"
              className="ld-stmt-h2"
              by="chars"
              stagger={0.018}
              triggerStart="top 85%"
            />
            <ClipReveal direction="fade" delay={0.4}>
              <p className="ld-stmt-sub">
                The operators already running this system are compounding their advantage in real time.
                Every new course completed. Every AI query answered. Every P2P credit earned.
                The system builds on itself — automatically.
              </p>
              <div className="ld-stmt-actions">
                <DownloadButtons size="lg" />
                <Link href="/download" className="btn-outline" style={{ fontSize: 13 }}>What's inside the app →</Link>
              </div>
            </ClipReveal>
          </div>
        </div>
      </section>

      {/* ── PHASES ──────────────────────── */}
      <section className="ld-ph-section">
        <div className="ld-ph-eyebrow">
          <ClipReveal direction="left">
            <span className="cat-num">03 / THE COMPETITIVE SYSTEM</span>
          </ClipReveal>
          <div className="ld-ph-line" />
        </div>
        {PHASES.map((p, i) => (
          <div key={i} className="ld-ph-row">
            <div className="ld-ph-row-num">
              <ClipReveal direction="up">
                <span className="ld-ph-big-num">{p.num}</span>
              </ClipReveal>
            </div>
            <div className="ld-ph-row-content">
              <div className="ld-ph-row-left">
                <span className="cat-num">PHASE / {p.phase}</span>
                <AnimatedText
                  html={p.title.replace(/\n/g, '<br>')}
                  as="h3"
                  className="ld-ph-title"
                  by="words"
                  stagger={0.06}
                  triggerStart="top 88%"
                />
              </div>
              <div className="ld-ph-row-right">
                <ClipReveal direction="fade" delay={0.1}>
                  <p className="ld-ph-desc">{p.desc}</p>
                  <span className="ld-ph-tag">— {p.tag}</span>
                </ClipReveal>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* ── STATS ───────────────────────── */}
      <section className="ld-sv-section">
        <div className="container">
          <div className="ld-sv-grid">
            {[
              { value: 12400, suffix: '+',  decimals: 0, label: 'OPERATORS RUNNING THE SYSTEM' },
              { value: 1400,  suffix: '+',  decimals: 0, label: 'COURSES IN THE LIBRARY' },
              { value: 340,   suffix: '%',  decimals: 0, label: 'AVG OUTPUT INCREASE (90 DAYS)' },
              { value: 0,     suffix: '',   decimals: 0, label: 'CREDIT CARD REQUIRED' },
            ].map((s, i) => (
              <ClipReveal key={i} direction="up" delay={i * 0.07}>
                <div className="ld-sv-item">
                  <div className="ld-sv-num">
                    <AnimatedCounter value={s.value} suffix={s.suffix} decimals={s.decimals} />
                  </div>
                  <div className="cat-num ld-sv-label">{s.label}</div>
                </div>
              </ClipReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── DISCIPLINES ─────────────────── */}
      <section className="ld-disc-section">
        <div className="ld-disc-eyebrow">
          <ClipReveal direction="fade">
            <span className="cat-num">04 / COMPETITIVE ADVANTAGES</span>
          </ClipReveal>
          <div className="ld-disc-rule" />
          <ClipReveal direction="fade" delay={0.1}>
            <p className="ld-disc-sub">5 disciplines · 1,400+ courses</p>
          </ClipReveal>
        </div>
        {DISCIPLINES.map((d, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.04}>
            <Link href="/download" className="ld-disc-row">
              <span className="ld-disc-num">{d.num}</span>
              <div className="ld-disc-main">
                <h3 className="ld-disc-label">{d.label}</h3>
                <p className="ld-disc-desc">{d.desc}</p>
              </div>
              <div className="ld-disc-meta">
                <span className="ld-disc-arrow">→</span>
              </div>
            </Link>
          </ClipReveal>
        ))}
      </section>

      {/* ── RESULTS ─────────────────────── */}
      <section className="ld-trow-section">
        <div className="ld-trow-header">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>05 / PROOF OF RESULTS</span>
            <h2 className="ld-trow-title">
              They didn't<br />
              <em className="grad-text" style={{ fontStyle: 'normal' }}>wait either.</em>
            </h2>
          </ClipReveal>
          <ClipReveal direction="fade">
            <DownloadButtons size="sm" />
          </ClipReveal>
        </div>
        {RESULTS.map((t, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.04}>
            <div className="ld-trow">
              <span className="ld-trow-idx">{t.study}</span>
              <div className="ld-trow-avatar">{t.init}</div>
              <div className="ld-trow-info">
                <span className="ld-trow-name">{t.n}</span>
                <span className="ld-trow-role">{t.role}</span>
              </div>
              <p className="ld-trow-quote">&ldquo;{t.q}&rdquo;</p>
              <span className="ld-trow-badge">{t.badge}</span>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── FAQ ──────────────────────────── */}
      <section className="ld-faq-section">
        <div className="ld-faq-header">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>06 / FREQUENTLY ASKED</span>
            <h2 className="ld-faq-title">
              Still<br />
              <em className="grad-text" style={{ fontStyle: 'normal' }}>waiting?</em>
            </h2>
          </ClipReveal>
        </div>
        {FAQ_ITEMS.map((item, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.04}>
            <div className="ld-faq-row">
              <p className="ld-faq-q">{item.q}</p>
              <p className="ld-faq-a">{item.a}</p>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── GUARANTEE ────────────────────── */}
      <section className="ld-guarantee-section">
        <div className="container">
          <ClipReveal direction="fade">
            <div className="ld-guarantee-inner">
              <div className="ld-guarantee-icon">
                <svg width="24" height="28" viewBox="0 0 24 28" fill="none">
                  <path d="M12 1L23 5.5V14C23 20.5 18.5 26 12 27.5C5.5 26 1 20.5 1 14V5.5L12 1Z" stroke="currentColor" strokeWidth="1.2" fill="none"/>
                  <path d="M7 14l3.5 3.5L17 10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="ld-guarantee-text">
                <p className="ld-guarantee-headline">Zero risk. By design.</p>
                <p className="ld-guarantee-sub">No credit card · No commitment · Uninstall in 10 seconds · Free forever</p>
              </div>
              <DownloadButtons size="sm" />
            </div>
          </ClipReveal>
        </div>
      </section>

      {/* ── APP SECTION ─────────────────── */}
      <section className="ld-app-section">
        <div className="container">
          <div className="ld-app-inner">
            <div className="ld-app-text">
              <ClipReveal direction="up">
                <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>CENTURION APP — FREE DOWNLOAD</span>
                <h2 className="ld-app-title">
                  The gap closes<br />
                  <em className="grad-text" style={{ fontStyle: 'normal' }}>on download.</em>
                </h2>
              </ClipReveal>
              <ClipReveal direction="fade" delay={0.15}>
                <p className="ld-app-sub">
                  1,400+ courses · Exclusive podcasts · AI advisor · P2P network · Offline mode
                </p>
              </ClipReveal>
              <ClipReveal direction="fade" delay={0.25}>
                <DownloadButtons size="lg" />
                <p className="cat-num" style={{ marginTop: 16, opacity: .35 }}>No credit card required · Free forever</p>
              </ClipReveal>
            </div>
            <ClipReveal direction="up" delay={0.1}>
              <div className="ld-app-mockup">
                <div className="ld-app-phone">
                  <div className="ld-app-notch" />
                  <div className="ld-app-screen">
                    <div className="ld-app-screen-hdr">
                      <span className="ld-app-eyebrow">MARCUS VANCE</span>
                      <div className="ld-app-rule" />
                    </div>
                    <div className="ld-app-screen-hero">
                      <span className="ld-app-screen-num">1,400</span>
                      <span className="ld-app-screen-lbl">COURSES FREE</span>
                    </div>
                    {['Courses','Podcasts','AI Advisor','P2P Network','ELISE'].map((c, i) => (
                      <div key={c} className="ld-app-row">
                        <span className="ld-app-row-num">{String(i+1).padStart(2,'0')}</span>
                        <span className="ld-app-row-cat">{c}</span>
                        <span className="ld-app-row-arr">→</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ClipReveal>
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ────────────────────── */}
      <section className="ld-fcta-section">
        <div className="container">
          <ClipReveal direction="fade">
            <div className="ld-fcta-label">
              <span className="cat-num">MARCUS VANCE — 2026</span>
              <div className="ld-fcta-rule" />
            </div>
          </ClipReveal>
          <AnimatedText
            html={`Will you<br><em class="grad-text" style="font-style:normal">wait?</em>`}
            as="h2"
            className="ld-fcta-title"
            by="chars"
            stagger={0.016}
            triggerStart="top 88%"
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p className="ld-fcta-sub">
              1,400+ courses, AI advisor, P2P network — free, in one APK download.
              The operators who started yesterday are already ahead. Don't let today be another day they compound on.
            </p>
            <div className="ld-fcta-actions">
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
        .ld-hero {
          min-height: 90vh; display: flex; align-items: center;
          padding: calc(var(--nav-h,80px) + 80px) 0 100px;
          position: relative; overflow: hidden; border-bottom: 1px solid var(--border);
        }
        .ld-hero-bg {
          position: absolute; inset: 0; pointer-events: none;
          background:
            radial-gradient(ellipse 65% 55% at 30% 60%, rgba(196,150,58,.07) 0%, transparent 60%),
            radial-gradient(ellipse 55% 65% at 88% 20%, rgba(196,150,58,.04) 0%, transparent 55%);
        }
        .ld-hero-grid {
          position: absolute; inset: 0; pointer-events: none; opacity: .032;
          background-image: linear-gradient(var(--border2,rgba(255,255,255,.12)) 1px, transparent 1px),
                            linear-gradient(90deg, var(--border2,rgba(255,255,255,.12)) 1px, transparent 1px);
          background-size: 76px 76px;
          mask-image: radial-gradient(ellipse 60% 65% at 30% 60%, black 0%, transparent 80%);
          -webkit-mask-image: radial-gradient(ellipse 60% 65% at 30% 60%, black 0%, transparent 80%);
        }
        .ld-hero-inner { position: relative; z-index: 1; max-width: 860px; }
        .ld-hero-badge {
          display: inline-flex; align-items: center; gap: 10px;
          background: rgba(196,150,58,.06); border: 1px solid rgba(196,150,58,.18);
          border-radius: 100px; padding: 6px 16px; margin-bottom: 44px; width: fit-content;
        }
        .ld-live-dot {
          width: 7px; height: 7px; border-radius: 50%; background: #3fb950; flex-shrink: 0;
          animation: ld-pulse 2s ease-in-out infinite; box-shadow: 0 0 6px rgba(63,185,80,.4);
        }
        @keyframes ld-pulse { 0%,100%{opacity:1}50%{opacity:.3} }
        .ld-hero-h1 {
          font-family: var(--H); font-size: clamp(48px,9vw,124px);
          font-weight: 900; letter-spacing: -0.055em; line-height: 0.88; margin-bottom: 36px;
        }
        .ld-hero-sub { font-size: 17px; color: var(--muted); line-height: 1.85; max-width: 560px; margin-bottom: 40px; }
        .ld-hero-actions { display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 20px; }
        .ld-hero-note { opacity: .35; display: block; }

        /* MARQUEE */
        .ld-mq-wrap { overflow: hidden; border-bottom: 1px solid var(--border); background: rgba(196,150,58,.018); padding: 14px 0; }
        .ld-mq-inner { display: flex; white-space: nowrap; animation: ld-mq 40s linear infinite; will-change: transform; }
        @keyframes ld-mq { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        .ld-mq-item { display: inline-block; padding: 0 28px; font-family: var(--MONO); font-size: 9px; font-weight: 600; letter-spacing: .14em; color: var(--muted); text-transform: uppercase; }
        .ld-mq-dot { color: var(--gold2); opacity: .5; }

        /* STATEMENT */
        .ld-stmt { position: relative; border-top: 1px solid var(--border); overflow: hidden; }
        .ld-stmt-bg { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 80% 60% at 100% 50%, rgba(196,150,58,.06) 0%, transparent 60%), radial-gradient(ellipse 60% 80% at 0% 50%, rgba(196,150,58,.03) 0%, transparent 60%); }
        .ld-stmt-layout { display: grid; grid-template-columns: 1fr 1fr; min-height: 80vh; }
        .ld-stmt-img-col { position: relative; border-right: 1px solid var(--border); }
        .ld-stmt-img-inner { position: relative; height: 100%; min-height: 80vh; overflow: hidden; }
        .ld-stmt-photo { object-fit: cover; object-position: center top; filter: brightness(.85) contrast(1.06); }
        .ld-stmt-img-grad { position: absolute; inset: 0; background: linear-gradient(to right, rgba(5,6,9,.28) 0%, transparent 55%), linear-gradient(to top, rgba(5,6,9,.55) 0%, transparent 40%); pointer-events: none; }
        .ld-stmt-img-scan { position: absolute; inset: 0; background: repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,.008) 3px, rgba(255,255,255,.008) 4px); }
        .ld-stmt-float { position: absolute; bottom: 48px; left: 40px; right: 40px; background: rgba(5,6,9,.7); border: 1px solid var(--border2); border-radius: 14px; padding: 24px 28px; backdrop-filter: blur(12px); }
        .ld-stmt-float-q { font-family: var(--H); font-size: clamp(15px,1.4vw,20px); font-weight: 700; font-style: italic; line-height: 1.5; color: var(--fg2); letter-spacing: -.02em; }
        .ld-stmt-text-col { padding: 80px var(--page-px,48px); display: flex; flex-direction: column; justify-content: center; position: relative; z-index: 1; }
        .ld-stmt-h2 { font-family: var(--H); font-size: clamp(44px,6.5vw,100px); font-weight: 900; letter-spacing: -0.055em; line-height: .88; margin-bottom: 48px; }
        .ld-stmt-sub { font-size: 16px; color: var(--muted); line-height: 1.8; max-width: 420px; margin-bottom: 32px; }
        .ld-stmt-actions { display: flex; gap: 14px; flex-wrap: wrap; }

        /* PHASES */
        .ld-ph-section { padding: 0; border-top: 1px solid var(--border); }
        .ld-ph-eyebrow { display: flex; align-items: center; gap: 24px; padding: 40px var(--page-px,48px); border-bottom: 1px solid var(--border); }
        .ld-ph-line { flex: 1; height: 1px; background: var(--border); }
        .ld-ph-row { display: grid; grid-template-columns: 160px 1fr; border-bottom: 1px solid var(--border); min-height: 200px; }
        .ld-ph-row-num { border-right: 1px solid var(--border); display: flex; align-items: center; justify-content: center; padding: 40px 24px; }
        .ld-ph-big-num { font-family: var(--MONO); font-size: clamp(48px,7vw,100px); font-weight: 400; color: var(--border2); letter-spacing: -.04em; line-height: 1; }
        .ld-ph-row-content { display: grid; grid-template-columns: 1fr 1fr; }
        .ld-ph-row-left { padding: 40px var(--page-px,48px); border-right: 1px solid var(--border); display: flex; flex-direction: column; gap: 16px; }
        .ld-ph-title { font-family: var(--H); font-size: clamp(28px,3.5vw,50px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; }
        .ld-ph-row-right { padding: 40px var(--page-px,48px); display: flex; flex-direction: column; justify-content: center; gap: 16px; }
        .ld-ph-desc { font-size: 14px; color: var(--muted); line-height: 1.85; max-width: 440px; }
        .ld-ph-tag { font-family: var(--MONO); font-size: 10px; letter-spacing: .14em; color: var(--gold2); text-transform: uppercase; }

        /* STATS */
        .ld-sv-section { padding: 72px 0; border-top: 1px solid var(--border); background: var(--bg1); }
        .ld-sv-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 1px; border: 1px solid var(--border); border-radius: 16px; overflow: hidden; background: var(--border); }
        .ld-sv-item { background: var(--bg1); padding: 36px 32px; display: flex; flex-direction: column; gap: 10px; transition: background .3s; }
        .ld-sv-item:hover { background: var(--bg2,var(--bg)); }
        .ld-sv-num { font-family: var(--H); font-size: clamp(36px,4.5vw,60px); font-weight: 900; letter-spacing: -.04em; line-height: 1; background: linear-gradient(135deg,var(--gold),var(--gold2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .ld-sv-label { opacity: .6; }

        /* DISCIPLINES */
        .ld-disc-section { border-top: 1px solid var(--border); }
        .ld-disc-eyebrow { display: flex; align-items: center; gap: 24px; padding: 40px var(--page-px,48px); border-bottom: 1px solid var(--border); }
        .ld-disc-rule { flex: 1; height: 1px; background: var(--border); }
        .ld-disc-sub { font-size: 12px; color: var(--muted); white-space: nowrap; }
        .ld-disc-row { display: grid; grid-template-columns: 100px 1fr auto; align-items: center; gap: 40px; padding: 32px var(--page-px,48px); border-bottom: 1px solid var(--border); text-decoration: none; color: inherit; transition: background .25s; position: relative; }
        .ld-disc-row::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--gold2); transform: scaleY(0); transition: transform .3s cubic-bezier(.16,1,.3,1); transform-origin: bottom; }
        .ld-disc-row:hover { background: var(--glass); }
        .ld-disc-row:hover::before { transform: scaleY(1); }
        .ld-disc-num { font-family: var(--MONO); font-size: clamp(32px,4vw,52px); font-weight: 400; color: var(--border2); letter-spacing: -.04em; line-height: 1; }
        .ld-disc-label { font-family: var(--H); font-size: clamp(20px,3vw,42px); font-weight: 900; letter-spacing: -.04em; margin-bottom: 6px; }
        .ld-disc-desc { font-size: 13px; color: var(--muted); line-height: 1.5; }
        .ld-disc-meta { display: flex; align-items: center; }
        .ld-disc-arrow { font-size: 18px; color: var(--muted); transition: transform .2s, color .2s; }
        .ld-disc-row:hover .ld-disc-arrow { transform: translateX(6px); color: var(--gold2); }

        /* RESULTS */
        .ld-trow-section { border-top: 1px solid var(--border); background: var(--bg1); }
        .ld-trow-header { display: flex; justify-content: space-between; align-items: flex-end; padding: 72px var(--page-px,48px) 48px; border-bottom: 1px solid var(--border); flex-wrap: wrap; gap: 24px; }
        .ld-trow-title { font-family: var(--H); font-size: clamp(36px,5vw,68px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; margin-top: 12px; }
        .ld-trow { display: grid; grid-template-columns: 56px 48px 180px 1fr auto; align-items: center; gap: 32px; padding: 28px var(--page-px,48px); border-bottom: 1px solid var(--border); transition: background .25s; }
        .ld-trow:hover { background: var(--glass); }
        .ld-trow-idx { font-family: var(--MONO); font-size: clamp(24px,3vw,40px); font-weight: 400; color: var(--border2); letter-spacing: -.04em; line-height: 1; }
        .ld-trow-avatar { width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg,rgba(196,150,58,.22),rgba(232,184,75,.06)); border: 1px solid rgba(196,150,58,.22); display: flex; align-items: center; justify-content: center; font-family: var(--H); font-weight: 800; font-size: 12px; color: var(--gold2); flex-shrink: 0; }
        .ld-trow-info { display: flex; flex-direction: column; gap: 3px; }
        .ld-trow-name { font-family: var(--H); font-weight: 700; font-size: 14px; letter-spacing: -.01em; }
        .ld-trow-role { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; }
        .ld-trow-quote { font-size: 13px; color: var(--fg2); font-style: italic; line-height: 1.5; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; opacity: .8; }
        .ld-trow-badge { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--gold2); background: rgba(196,150,58,.08); border: 1px solid rgba(196,150,58,.2); padding: 5px 14px; border-radius: 100px; white-space: nowrap; text-transform: uppercase; }

        /* APP */
        .ld-app-section { border-top: 1px solid var(--border); background: var(--bg1); }
        .ld-app-inner { display: grid; grid-template-columns: 1fr auto; gap: 80px; align-items: center; padding: 80px var(--page-px,48px); }
        .ld-app-title { font-family: var(--H); font-size: clamp(40px,5vw,72px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; margin-top: 16px; margin-bottom: 24px; }
        .ld-app-sub { font-size: 14px; color: var(--fg2); line-height: 1.7; max-width: 480px; margin-bottom: 32px; }
        .ld-app-mockup { display: flex; justify-content: center; }
        .ld-app-phone { width: 260px; height: 520px; background: var(--bg); border-radius: 36px; border: 1.5px solid var(--border2); overflow: hidden; position: relative; box-shadow: 0 40px 80px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.06); }
        .ld-app-notch { position: absolute; top: 0; left: 50%; transform: translateX(-50%); width: 100px; height: 28px; background: var(--bg); border-radius: 0 0 16px 16px; z-index: 10; border: 1px solid var(--border); border-top: none; }
        .ld-app-screen { padding: 44px 20px 20px; height: 100%; display: flex; flex-direction: column; gap: 8px; }
        .ld-app-screen-hdr { display: flex; align-items: center; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--border); }
        .ld-app-eyebrow { font-size: 8px; font-weight: 700; letter-spacing: 3px; color: var(--gold2); }
        .ld-app-rule { flex: 1; height: 1px; background: var(--border); }
        .ld-app-screen-hero { text-align: center; padding: 16px 0; }
        .ld-app-screen-num { display: block; font-family: var(--MONO); font-size: 38px; font-weight: 900; color: var(--gold2); letter-spacing: -2px; line-height: 1; }
        .ld-app-screen-lbl { font-size: 8px; font-weight: 700; letter-spacing: 3px; color: var(--muted); }
        .ld-app-row { display: flex; align-items: center; gap: 10px; padding: 8px 12px; background: var(--bg1); border-radius: 8px; border: 1px solid var(--border); }
        .ld-app-row-num { font-family: var(--MONO); font-size: 10px; color: var(--muted); width: 20px; }
        .ld-app-row-cat { flex: 1; font-size: 11px; font-weight: 700; color: var(--fg); }
        .ld-app-row-arr { font-size: 9px; color: var(--gold2); }

        /* CTA */
        .ld-fcta-section { padding: 160px 0; border-top: 1px solid var(--border); }
        .ld-fcta-label { display: flex; align-items: center; gap: 24px; margin-bottom: 48px; }
        .ld-fcta-rule { flex: 1; height: 1px; background: var(--border); }
        .ld-fcta-title { font-family: var(--H); font-size: clamp(56px,11vw,160px); font-weight: 900; letter-spacing: -.055em; line-height: .88; margin-bottom: 48px; }
        .ld-fcta-sub { font-size: 17px; color: var(--muted); line-height: 1.8; max-width: 500px; margin-bottom: 32px; }
        .ld-fcta-actions { display: flex; gap: 14px; flex-wrap: wrap; }

        /* TRUST CHIPS */
        .ld-hero-trust { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 8px; }
        .ld-trust-chip { display: inline-flex; align-items: center; gap: 6px; font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--fg2); text-transform: uppercase; }
        .ld-trust-check { color: var(--gold2); font-size: 12px; font-weight: 700; }

        /* PROBLEM/PAIN */
        .ld-pain-section { border-top: 1px solid var(--border); }
        .ld-pain-eyebrow { display: flex; align-items: center; gap: 24px; padding: 40px var(--page-px,48px); border-bottom: 1px solid var(--border); }
        .ld-pain-rule { flex: 1; height: 1px; background: var(--border); }
        .ld-pain-headline-wrap { padding: 72px var(--page-px,48px) 48px; }
        .ld-pain-title { font-family: var(--H); font-size: clamp(36px,5vw,72px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; }
        .ld-pain-row { display: grid; grid-template-columns: 80px 1fr; align-items: start; gap: 32px; padding: 32px var(--page-px,48px); border-bottom: 1px solid var(--border); transition: background .25s; }
        .ld-pain-row:hover { background: var(--glass); }
        .ld-pain-num { font-family: var(--MONO); font-size: clamp(28px,4vw,48px); font-weight: 400; color: rgba(196,150,58,.2); letter-spacing: -.04em; line-height: 1.1; }
        .ld-pain-content { display: flex; flex-direction: column; gap: 8px; padding-top: 4px; }
        .ld-pain-h3 { font-family: var(--H); font-size: clamp(18px,2.2vw,26px); font-weight: 800; letter-spacing: -.03em; color: var(--fg); }
        .ld-pain-body { font-size: 14px; color: var(--muted); line-height: 1.75; max-width: 540px; }

        /* FAQ */
        .ld-faq-section { border-top: 1px solid var(--border); background: var(--bg1); }
        .ld-faq-header { padding: 72px var(--page-px,48px) 48px; border-bottom: 1px solid var(--border); }
        .ld-faq-title { font-family: var(--H); font-size: clamp(36px,5vw,68px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; margin-top: 12px; }
        .ld-faq-row { display: grid; grid-template-columns: 1fr 1.2fr; gap: 48px; align-items: start; padding: 36px var(--page-px,48px); border-bottom: 1px solid var(--border); transition: background .25s; }
        .ld-faq-row:hover { background: var(--glass); }
        .ld-faq-q { font-family: var(--H); font-size: clamp(16px,1.6vw,22px); font-weight: 800; letter-spacing: -.025em; color: var(--fg); }
        .ld-faq-a { font-size: 14px; color: var(--muted); line-height: 1.8; }

        /* GUARANTEE */
        .ld-guarantee-section { padding: 48px 0; border-top: 1px solid var(--border); }
        .ld-guarantee-inner { display: flex; align-items: center; gap: 24px; padding: 32px 40px; border: 1px solid rgba(196,150,58,.2); border-radius: 16px; background: rgba(196,150,58,.04); flex-wrap: wrap; }
        .ld-guarantee-icon { color: var(--gold2); flex-shrink: 0; }
        .ld-guarantee-text { flex: 1; min-width: 200px; }
        .ld-guarantee-headline { font-family: var(--H); font-size: 20px; font-weight: 800; letter-spacing: -.025em; color: var(--fg); margin-bottom: 4px; }
        .ld-guarantee-sub { font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; }

        /* RESPONSIVE */
        @media (max-width: 1000px) {
          .ld-stmt-layout { grid-template-columns: 1fr; }
          .ld-stmt-img-col { display: none; }
          .ld-stmt-text-col { padding: 72px var(--page-px,48px); }
          .ld-ph-row { grid-template-columns: 80px 1fr; }
          .ld-ph-row-content { grid-template-columns: 1fr; }
          .ld-ph-row-right { border-top: 1px solid var(--border); }
        }
        @media (max-width: 900px) {
          .ld-sv-grid { grid-template-columns: repeat(2,1fr); }
          .ld-app-inner { grid-template-columns: 1fr; gap: 48px; }
          .ld-app-mockup { display: none; }
          .ld-trow { grid-template-columns: 48px 44px 1fr auto; gap: 20px; }
          .ld-trow-quote { display: none; }
          .ld-faq-row { grid-template-columns: 1fr; gap: 12px; }
          .ld-guarantee-inner { gap: 16px; padding: 24px; }
        }
        @media (max-width: 768px) {
          .ld-disc-row { grid-template-columns: 64px 1fr auto; gap: 20px; padding: 24px var(--page-px,32px); }
          .ld-disc-desc { display: none; }
        }
        @media (max-width: 640px) {
          .ld-ph-row { grid-template-columns: 1fr; }
          .ld-ph-row-num { display: none; }
          .ld-ph-row-content { grid-template-columns: 1fr; }
          .ld-stmt-text-col { padding: 48px var(--page-px,24px); }
          .ld-stmt-h2 { font-size: clamp(40px,14vw,80px); margin-bottom: 32px; }
          .ld-fcta-section { padding: 100px 0; }
          .ld-fcta-title { font-size: clamp(40px,14vw,80px); margin-bottom: 32px; }
          .ld-pain-row { grid-template-columns: 1fr; gap: 8px; }
          .ld-pain-num { font-size: 22px; }
          .ld-pain-headline-wrap { padding: 48px var(--page-px,24px) 32px; }
          .ld-hero-trust { gap: 10px; }
        }
        @media (max-width: 480px) {
          .ld-disc-row { grid-template-columns: 44px 1fr auto; gap: 12px; }
          .ld-trow { grid-template-columns: 44px 1fr auto; gap: 12px; }
          .ld-trow-idx { display: none; }
        }
      `}</style>
    </>
  )
}

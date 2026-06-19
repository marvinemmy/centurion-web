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
  title: 'Stop Preparing. Start Executing. — Marcus Vance',
  description:
    'Your system is ready. 1,400+ courses, AI advisor, P2P network — all in one free download. Zero friction. Instant access. Real results.',
  robots: { index: true, follow: true },
}

const PHASES = [
  {
    num: '001', phase: 'DIAGNOSE',
    title: 'Find\nthe gap.',
    desc: 'Before you execute, you need clarity. What is actually stopping you from scaling? Where is the leak in your system? Module 001 gives you the diagnostic framework used by 12,000+ operators.',
    tag: 'CLARITY',
  },
  {
    num: '002', phase: 'LOAD',
    title: 'Load\nthe system.',
    desc: '1,400+ courses, distilled into execution-ready frameworks. No theory. No fluff. Every module has exactly one outcome: a decision made, a system launched, a lever pulled.',
    tag: 'TOOLS',
  },
  {
    num: '003', phase: 'EXECUTE',
    title: 'Run\nthe plays.',
    desc: 'The difference between operators and students is execution speed. The AI advisor is live. The framework is loaded. All that\'s left is the action.',
    tag: 'ACTION',
  },
  {
    num: '004', phase: 'SCALE',
    title: 'Multiply\nthe results.',
    desc: 'Once the first system is profitable, you stack. More channels, more leverage, more compounding. The platform grows with you — every new course builds on the last.',
    tag: 'GROWTH',
  },
]

const DISCIPLINES = [
  { num: '001', label: 'FUNNELS & CONVERSION', desc: 'Build revenue systems that run automatically' },
  { num: '002', label: 'MARKETING & TRAFFIC', desc: 'Acquire customers at scale, profitably' },
  { num: '003', label: 'BUSINESS OPERATIONS', desc: 'Systemize so the machine runs without you' },
  { num: '004', label: 'CONTENT & SOCIAL MEDIA', desc: 'Build an audience that generates income' },
  { num: '005', label: 'MINDSET & EXECUTION', desc: 'The mental operating system of high performers' },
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
  { num: '01', headline: 'You\'ve been "preparing" for months.', body: 'More content. More notes. More plans. Your revenue hasn\'t moved.' },
  { num: '02', headline: 'You have tools. Not a system.', body: 'Three half-finished courses, 12 apps, and zero execution infrastructure.' },
  { num: '03', headline: 'You know what to do.', body: 'The gap isn\'t knowledge. It\'s the absence of a framework that forces action.' },
  { num: '04', headline: 'Your competitors aren\'t waiting.', body: 'While you\'re "getting ready," operators in this system are already scaling.' },
]

const FAQ_ITEMS = [
  { q: 'Is it actually free?', a: 'Yes. 100% free. No subscription, no credit card, no hidden fees. Download, open the first module, and start executing.' },
  { q: 'Does it really work?', a: '12,400+ operators trained. Results on record: +$11k/month, ×90 audience growth, CPL reduced 81%. The proof is in the section above.' },
  { q: 'Why is it free?', a: 'Marcus built the network on one principle: prove the system works first. Your results are the only marketing that matters. No ads, no upsells.' },
  { q: 'How long before I see results?', a: 'The fastest operators see traction in 2–4 weeks. The diagnostic module tells you exactly where to start based on your situation.' },
  { q: 'What if it\'s not for me?', a: 'Uninstall in 10 seconds. No card required, no commitment, no cancellation flow. Zero risk — by design.' },
]

const MQ = ['STOP PREPARING','START EXECUTING','1,400+ COURSES','AI ADVISOR','P2P NETWORK','FREE DOWNLOAD','ANDROID APK','INSTANT ACCESS','ZERO FRICTION','REAL RESULTS']

export default function LandingBPage() {
  return (
    <>
      {/* ── HERO ─────────────────────────── */}
      <section className="lb-hero">
        <div className="lb-hero-bg" />
        <div className="lb-hero-grid" aria-hidden />
        <div className="container lb-hero-inner">
          <ClipReveal direction="fade">
            <div className="lb-hero-badge">
              <span className="lb-live-dot" />
              <span className="cat-num">1,400+ COURSES · AI ADVISOR · P2P NETWORK · FREE DOWNLOAD</span>
            </div>
          </ClipReveal>
          <AnimatedText
            html={`Stop<br>Preparing.<br><em class="grad-text" style="font-style:normal">Start Executing.</em>`}
            as="h1"
            className="lb-hero-h1"
            by="words"
            stagger={0.07}
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p className="lb-hero-sub">
              The system is built. The tools are loaded. 1,400+ courses, exclusive podcasts,
              and a built-in AI advisor — all in one free download. The only thing missing is you.
            </p>
            <div className="lb-hero-actions">
              <DownloadButtons size="lg" />
              <Link href="/about" className="btn-outline" style={{ fontSize: 14 }}>About Marcus Vance</Link>
            </div>
            <div className="lb-hero-trust">
              {['Free download', 'No credit card required', 'Instant access', 'Android APK'].map((item, i) => (
                <span key={i} className="lb-trust-chip"><span className="lb-trust-check">✓</span>{item}</span>
              ))}
            </div>
          </ClipReveal>
        </div>
      </section>

      {/* ── MARQUEE ──────────────────────── */}
      <div className="lb-mq-wrap">
        <div className="lb-mq-inner">
          {[...MQ, ...MQ].map((t, i) => (
            <span key={i} className="lb-mq-item">{t}<span className="lb-mq-dot"> ·</span></span>
          ))}
        </div>
      </div>

      {/* ── PROBLEM/PAIN ─────────────────── */}
      <section className="lb-pain-section">
        <div className="lb-pain-eyebrow">
          <ClipReveal direction="left">
            <span className="cat-num">THE PROBLEM</span>
          </ClipReveal>
          <div className="lb-pain-rule" />
        </div>
        <div className="container lb-pain-headline-wrap">
          <AnimatedText
            html={`You know what to do.<br><em class="grad-text" style="font-style:normal">You're not doing it.</em>`}
            as="h2"
            className="lb-pain-title"
            by="words"
            stagger={0.06}
            triggerStart="top 88%"
          />
        </div>
        {PAIN_POINTS.map((p, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.05}>
            <div className="lb-pain-row">
              <span className="lb-pain-num">{p.num}</span>
              <div className="lb-pain-content">
                <h3 className="lb-pain-h3">{p.headline}</h3>
                <p className="lb-pain-body">{p.body}</p>
              </div>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── STATEMENT ────────────────────── */}
      <section className="lb-stmt">
        <div className="lb-stmt-bg" />
        <div className="lb-stmt-layout">
          <SplitWipe className="lb-stmt-img-col">
            <div className="lb-stmt-img-inner">
              <Image src={IMG.stmtVisual} alt="Entrepreneur in execution mode" fill sizes="50vw" className="lb-stmt-photo" />
              <div className="lb-stmt-img-grad" />
              <div className="lb-stmt-img-scan" />
              <div className="lb-stmt-float">
                <span className="cat-num" style={{ display: 'block', marginBottom: 8 }}>MARCUS VANCE — 2026</span>
                <p className="lb-stmt-float-q">&ldquo;Knowledge without execution is just entertainment.&rdquo;</p>
              </div>
            </div>
          </SplitWipe>
          <div className="lb-stmt-text-col">
            <ClipReveal direction="fade">
              <span className="cat-num" style={{ display: 'block', marginBottom: 32 }}>02 / SYSTEM</span>
            </ClipReveal>
            <AnimatedText
              html={`The system<br>is live.<br><em class="grad-text" style="font-style:normal">Are you?</em>`}
              as="h2"
              className="lb-stmt-h2"
              by="chars"
              stagger={0.018}
              triggerStart="top 85%"
            />
            <ClipReveal direction="fade" delay={0.4}>
              <p className="lb-stmt-sub">
                Everything you need to build, scale, and monetize is already inside the app.
                1,400 proven frameworks. An AI advisor that never sleeps. A P2P network of operators building in real time.
              </p>
              <div className="lb-stmt-actions">
                <DownloadButtons size="lg" />
                <Link href="/download" className="btn-outline" style={{ fontSize: 13 }}>See what's inside →</Link>
              </div>
            </ClipReveal>
          </div>
        </div>
      </section>

      {/* ── PHASES ──────────────────────── */}
      <section className="lb-ph-section">
        <div className="lb-ph-eyebrow">
          <ClipReveal direction="left">
            <span className="cat-num">03 / THE EXECUTION METHOD</span>
          </ClipReveal>
          <div className="lb-ph-line" />
        </div>
        {PHASES.map((p, i) => (
          <div key={i} className="lb-ph-row">
            <div className="lb-ph-row-num">
              <ClipReveal direction="up">
                <span className="lb-ph-big-num">{p.num}</span>
              </ClipReveal>
            </div>
            <div className="lb-ph-row-content">
              <div className="lb-ph-row-left">
                <span className="cat-num">PHASE / {p.phase}</span>
                <AnimatedText
                  html={p.title.replace(/\n/g, '<br>')}
                  as="h3"
                  className="lb-ph-title"
                  by="words"
                  stagger={0.06}
                  triggerStart="top 88%"
                />
              </div>
              <div className="lb-ph-row-right">
                <ClipReveal direction="fade" delay={0.1}>
                  <p className="lb-ph-desc">{p.desc}</p>
                  <span className="lb-ph-tag">— {p.tag}</span>
                </ClipReveal>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* ── STATS ───────────────────────── */}
      <section className="lb-sv-section">
        <div className="container">
          <div className="lb-sv-grid">
            {[
              { value: 12400, suffix: '+',  decimals: 0, label: 'OPERATORS TRAINED' },
              { value: 1400,  suffix: '+',  decimals: 0, label: 'PREMIUM COURSES' },
              { value: 340,   suffix: '%',  decimals: 0, label: 'AVG OUTPUT INCREASE' },
              { value: 4.9,   suffix: '/5', decimals: 1, label: 'SATISFACTION SCORE' },
            ].map((s, i) => (
              <ClipReveal key={i} direction="up" delay={i * 0.07}>
                <div className="lb-sv-item">
                  <div className="lb-sv-num">
                    <AnimatedCounter value={s.value} suffix={s.suffix} decimals={s.decimals} />
                  </div>
                  <div className="cat-num lb-sv-label">{s.label}</div>
                </div>
              </ClipReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── DISCIPLINES ─────────────────── */}
      <section className="lb-disc-section">
        <div className="lb-disc-eyebrow">
          <ClipReveal direction="fade">
            <span className="cat-num">04 / EXECUTION MODULES</span>
          </ClipReveal>
          <div className="lb-disc-rule" />
          <ClipReveal direction="fade" delay={0.1}>
            <p className="lb-disc-sub">5 disciplines · 1,400+ courses</p>
          </ClipReveal>
        </div>
        {DISCIPLINES.map((d, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.04}>
            <Link href="/download" className="lb-disc-row">
              <span className="lb-disc-num">{d.num}</span>
              <div className="lb-disc-main">
                <h3 className="lb-disc-label">{d.label}</h3>
                <p className="lb-disc-desc">{d.desc}</p>
              </div>
              <div className="lb-disc-meta">
                <span className="lb-disc-arrow">→</span>
              </div>
            </Link>
          </ClipReveal>
        ))}
      </section>

      {/* ── RESULTS ─────────────────────── */}
      <section className="lb-trow-section">
        <div className="lb-trow-header">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>05 / OPERATOR RESULTS</span>
            <h2 className="lb-trow-title">
              Real people.<br />
              <em className="grad-text" style={{ fontStyle: 'normal' }}>Real numbers.</em>
            </h2>
          </ClipReveal>
          <ClipReveal direction="fade">
            <DownloadButtons size="sm" />
          </ClipReveal>
        </div>
        {RESULTS.map((t, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.04}>
            <div className="lb-trow">
              <span className="lb-trow-idx">{t.study}</span>
              <div className="lb-trow-avatar">{t.init}</div>
              <div className="lb-trow-info">
                <span className="lb-trow-name">{t.n}</span>
                <span className="lb-trow-role">{t.role}</span>
              </div>
              <p className="lb-trow-quote">&ldquo;{t.q}&rdquo;</p>
              <span className="lb-trow-badge">{t.badge}</span>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── FAQ ──────────────────────────── */}
      <section className="lb-faq-section">
        <div className="lb-faq-header">
          <ClipReveal direction="up">
            <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>06 / FREQUENTLY ASKED</span>
            <h2 className="lb-faq-title">
              Before you<br />
              <em className="grad-text" style={{ fontStyle: 'normal' }}>download.</em>
            </h2>
          </ClipReveal>
        </div>
        {FAQ_ITEMS.map((item, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.04}>
            <div className="lb-faq-row">
              <p className="lb-faq-q">{item.q}</p>
              <p className="lb-faq-a">{item.a}</p>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── GUARANTEE ────────────────────── */}
      <section className="lb-guarantee-section">
        <div className="container">
          <ClipReveal direction="fade">
            <div className="lb-guarantee-inner">
              <div className="lb-guarantee-icon">
                <svg width="24" height="28" viewBox="0 0 24 28" fill="none">
                  <path d="M12 1L23 5.5V14C23 20.5 18.5 26 12 27.5C5.5 26 1 20.5 1 14V5.5L12 1Z" stroke="currentColor" strokeWidth="1.2" fill="none"/>
                  <path d="M7 14l3.5 3.5L17 10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="lb-guarantee-text">
                <p className="lb-guarantee-headline">Zero risk. By design.</p>
                <p className="lb-guarantee-sub">No credit card · No commitment · Uninstall in 10 seconds · Free forever</p>
              </div>
              <DownloadButtons size="sm" />
            </div>
          </ClipReveal>
        </div>
      </section>

      {/* ── APP SECTION ─────────────────── */}
      <section className="lb-app-section">
        <div className="container">
          <div className="lb-app-inner">
            <div className="lb-app-text">
              <ClipReveal direction="up">
                <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>CENTURION APP — ANDROID</span>
                <h2 className="lb-app-title">
                  Everything<br />
                  <em className="grad-text" style={{ fontStyle: 'normal' }}>in one app.</em>
                </h2>
              </ClipReveal>
              <ClipReveal direction="fade" delay={0.15}>
                <p className="lb-app-sub">
                  1,400+ courses · Exclusive podcasts · AI advisor · Offline mode · P2P network
                </p>
              </ClipReveal>
              <ClipReveal direction="fade" delay={0.25}>
                <DownloadButtons size="lg" />
                <p className="cat-num" style={{ marginTop: 16, opacity: .35 }}>No credit card required · Free forever</p>
              </ClipReveal>
            </div>
            <ClipReveal direction="up" delay={0.1}>
              <div className="lb-app-mockup">
                <div className="lb-app-phone">
                  <div className="lb-app-notch" />
                  <div className="lb-app-screen">
                    <div className="lb-app-screen-hdr">
                      <span className="lb-app-eyebrow">MARCUS VANCE</span>
                      <div className="lb-app-rule" />
                    </div>
                    <div className="lb-app-screen-hero">
                      <span className="lb-app-screen-num">1,400</span>
                      <span className="lb-app-screen-lbl">COURSES</span>
                    </div>
                    {['Courses','Podcasts','AI Advisor','P2P Network','ELISE'].map((c, i) => (
                      <div key={c} className="lb-app-row">
                        <span className="lb-app-row-num">{String(i+1).padStart(2,'0')}</span>
                        <span className="lb-app-row-cat">{c}</span>
                        <span className="lb-app-row-arr">→</span>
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
      <section className="lb-fcta-section">
        <div className="container">
          <ClipReveal direction="fade">
            <div className="lb-fcta-label">
              <span className="cat-num">MARCUS VANCE — 2026</span>
              <div className="lb-fcta-rule" />
            </div>
          </ClipReveal>
          <AnimatedText
            html={`Execute.<br><em class="grad-text" style="font-style:normal">Now.</em>`}
            as="h2"
            className="lb-fcta-title"
            by="chars"
            stagger={0.016}
            triggerStart="top 88%"
          />
          <ClipReveal direction="fade" delay={0.3}>
            <p className="lb-fcta-sub">
              Stop reading about execution. Download the app, open the first course, and build.
              That's the only move that matters.
            </p>
            <div className="lb-fcta-actions">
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
        .lb-hero {
          min-height: 90vh; display: flex; align-items: center;
          padding: calc(var(--nav-h,80px) + 80px) 0 100px;
          position: relative; overflow: hidden; border-bottom: 1px solid var(--border);
        }
        .lb-hero-bg {
          position: absolute; inset: 0; pointer-events: none;
          background:
            radial-gradient(ellipse 70% 60% at 25% 55%, rgba(196,150,58,.07) 0%, transparent 60%),
            radial-gradient(ellipse 50% 70% at 90% 20%, rgba(196,150,58,.04) 0%, transparent 55%);
        }
        .lb-hero-grid {
          position: absolute; inset: 0; pointer-events: none; opacity: .035;
          background-image: linear-gradient(var(--border2,rgba(255,255,255,.12)) 1px, transparent 1px),
                            linear-gradient(90deg, var(--border2,rgba(255,255,255,.12)) 1px, transparent 1px);
          background-size: 80px 80px;
          mask-image: radial-gradient(ellipse 55% 60% at 25% 55%, black 0%, transparent 80%);
          -webkit-mask-image: radial-gradient(ellipse 55% 60% at 25% 55%, black 0%, transparent 80%);
        }
        .lb-hero-inner { position: relative; z-index: 1; max-width: 860px; }
        .lb-hero-badge {
          display: inline-flex; align-items: center; gap: 10px;
          background: rgba(196,150,58,.06); border: 1px solid rgba(196,150,58,.18);
          border-radius: 100px; padding: 6px 16px; margin-bottom: 44px; width: fit-content;
        }
        .lb-live-dot {
          width: 7px; height: 7px; border-radius: 50%; background: #3fb950; flex-shrink: 0;
          animation: lb-pulse 2s ease-in-out infinite; box-shadow: 0 0 6px rgba(63,185,80,.4);
        }
        @keyframes lb-pulse { 0%,100%{opacity:1}50%{opacity:.3} }
        .lb-hero-h1 {
          font-family: var(--H); font-size: clamp(56px,10vw,136px);
          font-weight: 900; letter-spacing: -0.055em; line-height: 0.88; margin-bottom: 36px;
        }
        .lb-hero-sub { font-size: 17px; color: var(--muted); line-height: 1.85; max-width: 560px; margin-bottom: 40px; }
        .lb-hero-actions { display: flex; gap: 14px; flex-wrap: wrap; margin-bottom: 20px; }
        .lb-hero-note { opacity: .35; display: block; }

        /* MARQUEE */
        .lb-mq-wrap { overflow: hidden; border-bottom: 1px solid var(--border); background: rgba(196,150,58,.018); padding: 14px 0; }
        .lb-mq-inner { display: flex; white-space: nowrap; animation: lb-mq 36s linear infinite; will-change: transform; }
        @keyframes lb-mq { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        .lb-mq-item { display: inline-block; padding: 0 28px; font-family: var(--MONO); font-size: 9px; font-weight: 600; letter-spacing: .14em; color: var(--muted); text-transform: uppercase; }
        .lb-mq-dot { color: var(--gold2); opacity: .5; }

        /* STATEMENT */
        .lb-stmt { position: relative; border-top: 1px solid var(--border); overflow: hidden; }
        .lb-stmt-bg { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 80% 60% at 100% 50%, rgba(196,150,58,.06) 0%, transparent 60%), radial-gradient(ellipse 60% 80% at 0% 50%, rgba(196,150,58,.03) 0%, transparent 60%); }
        .lb-stmt-layout { display: grid; grid-template-columns: 1fr 1fr; min-height: 80vh; }
        .lb-stmt-img-col { position: relative; border-right: 1px solid var(--border); }
        .lb-stmt-img-inner { position: relative; height: 100%; min-height: 80vh; overflow: hidden; }
        .lb-stmt-photo { object-fit: cover; object-position: center top; filter: brightness(.85) contrast(1.06); }
        .lb-stmt-img-grad { position: absolute; inset: 0; background: linear-gradient(to right, rgba(5,6,9,.28) 0%, transparent 55%), linear-gradient(to top, rgba(5,6,9,.55) 0%, transparent 40%); pointer-events: none; }
        .lb-stmt-img-scan { position: absolute; inset: 0; background: repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,.008) 3px, rgba(255,255,255,.008) 4px); }
        .lb-stmt-float { position: absolute; bottom: 48px; left: 40px; right: 40px; background: rgba(5,6,9,.7); border: 1px solid var(--border2); border-radius: 14px; padding: 24px 28px; backdrop-filter: blur(12px); }
        .lb-stmt-float-q { font-family: var(--H); font-size: clamp(15px,1.4vw,20px); font-weight: 700; font-style: italic; line-height: 1.5; color: var(--fg2); letter-spacing: -.02em; }
        .lb-stmt-text-col { padding: 80px var(--page-px,48px); display: flex; flex-direction: column; justify-content: center; position: relative; z-index: 1; }
        .lb-stmt-h2 { font-family: var(--H); font-size: clamp(44px,6.5vw,100px); font-weight: 900; letter-spacing: -0.055em; line-height: .88; margin-bottom: 48px; }
        .lb-stmt-sub { font-size: 16px; color: var(--muted); line-height: 1.8; max-width: 420px; margin-bottom: 32px; }
        .lb-stmt-actions { display: flex; gap: 14px; flex-wrap: wrap; }

        /* PHASES */
        .lb-ph-section { padding: 0; border-top: 1px solid var(--border); }
        .lb-ph-eyebrow { display: flex; align-items: center; gap: 24px; padding: 40px var(--page-px,48px); border-bottom: 1px solid var(--border); }
        .lb-ph-line { flex: 1; height: 1px; background: var(--border); }
        .lb-ph-row { display: grid; grid-template-columns: 160px 1fr; border-bottom: 1px solid var(--border); min-height: 200px; }
        .lb-ph-row-num { border-right: 1px solid var(--border); display: flex; align-items: center; justify-content: center; padding: 40px 24px; }
        .lb-ph-big-num { font-family: var(--MONO); font-size: clamp(48px,7vw,100px); font-weight: 400; color: var(--border2); letter-spacing: -.04em; line-height: 1; }
        .lb-ph-row-content { display: grid; grid-template-columns: 1fr 1fr; }
        .lb-ph-row-left { padding: 40px var(--page-px,48px); border-right: 1px solid var(--border); display: flex; flex-direction: column; gap: 16px; }
        .lb-ph-title { font-family: var(--H); font-size: clamp(28px,3.5vw,50px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; }
        .lb-ph-row-right { padding: 40px var(--page-px,48px); display: flex; flex-direction: column; justify-content: center; gap: 16px; }
        .lb-ph-desc { font-size: 14px; color: var(--muted); line-height: 1.85; max-width: 440px; }
        .lb-ph-tag { font-family: var(--MONO); font-size: 10px; letter-spacing: .14em; color: var(--gold2); text-transform: uppercase; }

        /* STATS */
        .lb-sv-section { padding: 72px 0; border-top: 1px solid var(--border); background: var(--bg1); }
        .lb-sv-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 1px; border: 1px solid var(--border); border-radius: 16px; overflow: hidden; background: var(--border); }
        .lb-sv-item { background: var(--bg1); padding: 36px 32px; display: flex; flex-direction: column; gap: 10px; transition: background .3s; }
        .lb-sv-item:hover { background: var(--bg2,var(--bg)); }
        .lb-sv-num { font-family: var(--H); font-size: clamp(36px,4.5vw,60px); font-weight: 900; letter-spacing: -.04em; line-height: 1; background: linear-gradient(135deg,var(--gold),var(--gold2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .lb-sv-label { opacity: .6; }

        /* DISCIPLINES */
        .lb-disc-section { border-top: 1px solid var(--border); }
        .lb-disc-eyebrow { display: flex; align-items: center; gap: 24px; padding: 40px var(--page-px,48px); border-bottom: 1px solid var(--border); }
        .lb-disc-rule { flex: 1; height: 1px; background: var(--border); }
        .lb-disc-sub { font-size: 12px; color: var(--muted); white-space: nowrap; }
        .lb-disc-row { display: grid; grid-template-columns: 100px 1fr auto; align-items: center; gap: 40px; padding: 32px var(--page-px,48px); border-bottom: 1px solid var(--border); text-decoration: none; color: inherit; transition: background .25s; position: relative; }
        .lb-disc-row::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: var(--gold2); transform: scaleY(0); transition: transform .3s cubic-bezier(.16,1,.3,1); transform-origin: bottom; }
        .lb-disc-row:hover { background: var(--glass); }
        .lb-disc-row:hover::before { transform: scaleY(1); }
        .lb-disc-num { font-family: var(--MONO); font-size: clamp(32px,4vw,52px); font-weight: 400; color: var(--border2); letter-spacing: -.04em; line-height: 1; }
        .lb-disc-label { font-family: var(--H); font-size: clamp(20px,3vw,42px); font-weight: 900; letter-spacing: -.04em; margin-bottom: 6px; }
        .lb-disc-desc { font-size: 13px; color: var(--muted); line-height: 1.5; }
        .lb-disc-meta { display: flex; align-items: center; }
        .lb-disc-arrow { font-size: 18px; color: var(--muted); transition: transform .2s, color .2s; }
        .lb-disc-row:hover .lb-disc-arrow { transform: translateX(6px); color: var(--gold2); }

        /* RESULTS */
        .lb-trow-section { border-top: 1px solid var(--border); background: var(--bg1); }
        .lb-trow-header { display: flex; justify-content: space-between; align-items: flex-end; padding: 72px var(--page-px,48px) 48px; border-bottom: 1px solid var(--border); flex-wrap: wrap; gap: 24px; }
        .lb-trow-title { font-family: var(--H); font-size: clamp(36px,5vw,68px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; margin-top: 12px; }
        .lb-trow { display: grid; grid-template-columns: 56px 48px 180px 1fr auto; align-items: center; gap: 32px; padding: 28px var(--page-px,48px); border-bottom: 1px solid var(--border); transition: background .25s; }
        .lb-trow:hover { background: var(--glass); }
        .lb-trow-idx { font-family: var(--MONO); font-size: clamp(24px,3vw,40px); font-weight: 400; color: var(--border2); letter-spacing: -.04em; line-height: 1; }
        .lb-trow-avatar { width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(135deg,rgba(196,150,58,.22),rgba(232,184,75,.06)); border: 1px solid rgba(196,150,58,.22); display: flex; align-items: center; justify-content: center; font-family: var(--H); font-weight: 800; font-size: 12px; color: var(--gold2); flex-shrink: 0; }
        .lb-trow-info { display: flex; flex-direction: column; gap: 3px; }
        .lb-trow-name { font-family: var(--H); font-weight: 700; font-size: 14px; letter-spacing: -.01em; }
        .lb-trow-role { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; }
        .lb-trow-quote { font-size: 13px; color: var(--fg2); font-style: italic; line-height: 1.5; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; opacity: .8; }
        .lb-trow-badge { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--gold2); background: rgba(196,150,58,.08); border: 1px solid rgba(196,150,58,.2); padding: 5px 14px; border-radius: 100px; white-space: nowrap; text-transform: uppercase; }

        /* APP */
        .lb-app-section { border-top: 1px solid var(--border); background: var(--bg1); }
        .lb-app-inner { display: grid; grid-template-columns: 1fr auto; gap: 80px; align-items: center; padding: 80px var(--page-px,48px); }
        .lb-app-title { font-family: var(--H); font-size: clamp(40px,5vw,72px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; margin-top: 16px; margin-bottom: 24px; }
        .lb-app-sub { font-size: 14px; color: var(--fg2); line-height: 1.7; max-width: 480px; margin-bottom: 32px; }
        .lb-app-mockup { display: flex; justify-content: center; }
        .lb-app-phone { width: 260px; height: 520px; background: var(--bg); border-radius: 36px; border: 1.5px solid var(--border2); overflow: hidden; position: relative; box-shadow: 0 40px 80px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.06); }
        .lb-app-notch { position: absolute; top: 0; left: 50%; transform: translateX(-50%); width: 100px; height: 28px; background: var(--bg); border-radius: 0 0 16px 16px; z-index: 10; border: 1px solid var(--border); border-top: none; }
        .lb-app-screen { padding: 44px 20px 20px; height: 100%; display: flex; flex-direction: column; gap: 8px; }
        .lb-app-screen-hdr { display: flex; align-items: center; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--border); }
        .lb-app-eyebrow { font-size: 8px; font-weight: 700; letter-spacing: 3px; color: var(--gold2); }
        .lb-app-rule { flex: 1; height: 1px; background: var(--border); }
        .lb-app-screen-hero { text-align: center; padding: 16px 0; }
        .lb-app-screen-num { display: block; font-family: var(--MONO); font-size: 38px; font-weight: 900; color: var(--gold2); letter-spacing: -2px; line-height: 1; }
        .lb-app-screen-lbl { font-size: 8px; font-weight: 700; letter-spacing: 3px; color: var(--muted); }
        .lb-app-row { display: flex; align-items: center; gap: 10px; padding: 8px 12px; background: var(--bg1); border-radius: 8px; border: 1px solid var(--border); }
        .lb-app-row-num { font-family: var(--MONO); font-size: 10px; color: var(--muted); width: 20px; }
        .lb-app-row-cat { flex: 1; font-size: 11px; font-weight: 700; color: var(--fg); }
        .lb-app-row-arr { font-size: 9px; color: var(--gold2); }

        /* CTA */
        .lb-fcta-section { padding: 160px 0; border-top: 1px solid var(--border); }
        .lb-fcta-label { display: flex; align-items: center; gap: 24px; margin-bottom: 48px; }
        .lb-fcta-rule { flex: 1; height: 1px; background: var(--border); }
        .lb-fcta-title { font-family: var(--H); font-size: clamp(56px,11vw,160px); font-weight: 900; letter-spacing: -.055em; line-height: .88; margin-bottom: 48px; }
        .lb-fcta-sub { font-size: 17px; color: var(--muted); line-height: 1.8; max-width: 500px; margin-bottom: 32px; }
        .lb-fcta-actions { display: flex; gap: 14px; flex-wrap: wrap; }

        /* TRUST CHIPS */
        .lb-hero-trust { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 8px; }
        .lb-trust-chip { display: inline-flex; align-items: center; gap: 6px; font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--fg2); text-transform: uppercase; }
        .lb-trust-check { color: var(--gold2); font-size: 12px; font-weight: 700; }

        /* PROBLEM/PAIN */
        .lb-pain-section { border-top: 1px solid var(--border); }
        .lb-pain-eyebrow { display: flex; align-items: center; gap: 24px; padding: 40px var(--page-px,48px); border-bottom: 1px solid var(--border); }
        .lb-pain-rule { flex: 1; height: 1px; background: var(--border); }
        .lb-pain-headline-wrap { padding: 72px var(--page-px,48px) 48px; }
        .lb-pain-title { font-family: var(--H); font-size: clamp(36px,5vw,72px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; }
        .lb-pain-row { display: grid; grid-template-columns: 80px 1fr; align-items: start; gap: 32px; padding: 32px var(--page-px,48px); border-bottom: 1px solid var(--border); transition: background .25s; }
        .lb-pain-row:hover { background: var(--glass); }
        .lb-pain-num { font-family: var(--MONO); font-size: clamp(28px,4vw,48px); font-weight: 400; color: rgba(196,150,58,.2); letter-spacing: -.04em; line-height: 1.1; }
        .lb-pain-content { display: flex; flex-direction: column; gap: 8px; padding-top: 4px; }
        .lb-pain-h3 { font-family: var(--H); font-size: clamp(18px,2.2vw,26px); font-weight: 800; letter-spacing: -.03em; color: var(--fg); }
        .lb-pain-body { font-size: 14px; color: var(--muted); line-height: 1.75; max-width: 540px; }

        /* FAQ */
        .lb-faq-section { border-top: 1px solid var(--border); background: var(--bg1); }
        .lb-faq-header { padding: 72px var(--page-px,48px) 48px; border-bottom: 1px solid var(--border); }
        .lb-faq-title { font-family: var(--H); font-size: clamp(36px,5vw,68px); font-weight: 900; letter-spacing: -.045em; line-height: 1.0; margin-top: 12px; }
        .lb-faq-row { display: grid; grid-template-columns: 1fr 1.2fr; gap: 48px; align-items: start; padding: 36px var(--page-px,48px); border-bottom: 1px solid var(--border); transition: background .25s; }
        .lb-faq-row:hover { background: var(--glass); }
        .lb-faq-q { font-family: var(--H); font-size: clamp(16px,1.6vw,22px); font-weight: 800; letter-spacing: -.025em; color: var(--fg); }
        .lb-faq-a { font-size: 14px; color: var(--muted); line-height: 1.8; }

        /* GUARANTEE */
        .lb-guarantee-section { padding: 48px 0; border-top: 1px solid var(--border); }
        .lb-guarantee-inner { display: flex; align-items: center; gap: 24px; padding: 32px 40px; border: 1px solid rgba(196,150,58,.2); border-radius: 16px; background: rgba(196,150,58,.04); flex-wrap: wrap; }
        .lb-guarantee-icon { color: var(--gold2); flex-shrink: 0; }
        .lb-guarantee-text { flex: 1; min-width: 200px; }
        .lb-guarantee-headline { font-family: var(--H); font-size: 20px; font-weight: 800; letter-spacing: -.025em; color: var(--fg); margin-bottom: 4px; }
        .lb-guarantee-sub { font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; }

        /* RESPONSIVE */
        @media (max-width: 1000px) {
          .lb-stmt-layout { grid-template-columns: 1fr; }
          .lb-stmt-img-col { display: none; }
          .lb-stmt-text-col { padding: 72px var(--page-px,48px); }
          .lb-ph-row { grid-template-columns: 80px 1fr; }
          .lb-ph-row-content { grid-template-columns: 1fr; }
          .lb-ph-row-right { border-top: 1px solid var(--border); }
        }
        @media (max-width: 900px) {
          .lb-sv-grid { grid-template-columns: repeat(2,1fr); }
          .lb-app-inner { grid-template-columns: 1fr; gap: 48px; }
          .lb-app-mockup { display: none; }
          .lb-trow { grid-template-columns: 48px 44px 1fr auto; gap: 20px; }
          .lb-trow-quote { display: none; }
          .lb-faq-row { grid-template-columns: 1fr; gap: 12px; }
          .lb-guarantee-inner { gap: 16px; padding: 24px; }
        }
        @media (max-width: 768px) {
          .lb-disc-row { grid-template-columns: 64px 1fr auto; gap: 20px; padding: 24px var(--page-px,32px); }
          .lb-disc-desc { display: none; }
        }
        @media (max-width: 640px) {
          .lb-ph-row { grid-template-columns: 1fr; }
          .lb-ph-row-num { display: none; }
          .lb-ph-row-content { grid-template-columns: 1fr; }
          .lb-stmt-text-col { padding: 48px var(--page-px,24px); }
          .lb-stmt-h2 { font-size: clamp(40px,14vw,80px); margin-bottom: 32px; }
          .lb-fcta-section { padding: 100px 0; }
          .lb-fcta-title { font-size: clamp(40px,14vw,80px); margin-bottom: 32px; }
          .lb-pain-row { grid-template-columns: 1fr; gap: 8px; }
          .lb-pain-num { font-size: 22px; }
          .lb-pain-headline-wrap { padding: 48px var(--page-px,24px) 32px; }
          .lb-hero-trust { gap: 10px; }
        }
        @media (max-width: 480px) {
          .lb-disc-row { grid-template-columns: 44px 1fr auto; gap: 12px; }
          .lb-trow { grid-template-columns: 44px 1fr auto; gap: 12px; }
          .lb-trow-idx { display: none; }
        }
      `}</style>
    </>
  )
}
